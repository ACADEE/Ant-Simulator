/**
 * Composant Canvas pour le rendu visuel de la simulation
 */

import React, { useRef, useEffect } from 'react';
import type { SimulationState, Ant, FoodSource, Obstacle } from '../simulation/types';
import {
  AntState,
  STATE_COLORS,
  NEST_COLOR,
  OBSTACLE_COLOR,
  OBSTACLE_BORDER_COLOR,
  FIRE_COLOR,
  FIRE_BORDER_COLOR,
  CANVAS_CONFIG,
  SIMULATION_CONSTANTS
} from '../simulation/types';

export type InteractionMode = 'none' | 'add_obstacle' | 'remove_obstacle' | 'move_food' | 'add_fire';

interface CanvasStageProps {
  state: SimulationState;
  interactionMode: InteractionMode;
  obstacleSize: number;
  onCanvasClick?: (x: number, y: number) => void;
  onCanvasRightClick?: (x: number, y: number) => void;
  onFoodSourceDrag?: (sourceId: number, newX: number, newY: number) => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  state,
  interactionMode,
  obstacleSize,
  onCanvasClick,
  onCanvasRightClick,
  onFoodSourceDrag
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = React.useState<{ x: number; y: number } | null>(null);
  const [draggedSource, setDraggedSource] = React.useState<{ id: number; offsetX: number; offsetY: number } | null>(null);

  // Gérer le mouvement de la souris
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });

    // Gérer le drag de source de nourriture
    if (draggedSource && onFoodSourceDrag) {
      const newX = x - draggedSource.offsetX;
      const newY = y - draggedSource.offsetY;
      onFoodSourceDrag(draggedSource.id, newX, newY);
    }
  };

  const handleMouseLeave = () => {
    setMousePos(null);
    setDraggedSource(null);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (interactionMode !== 'move_food') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Chercher une source de nourriture à cette position
    const source = state.foodSources.find(s => {
      const dx = s.position.x - x;
      const dy = s.position.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      return dist <= s.radius;
    });

    if (source) {
      setDraggedSource({
        id: source.id,
        offsetX: x - source.position.x,
        offsetY: y - source.position.y
      });
    }
  };

  const handleMouseUp = () => {
    setDraggedSource(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onCanvasClick) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onCanvasClick(x, y);
  };

  const handleRightClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!onCanvasRightClick) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onCanvasRightClick(x, y);
  };

  // Rendu de la simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = CANVAS_CONFIG.BACKGROUND_COLOR;
    ctx.fillRect(0, 0, CANVAS_CONFIG.WIDTH, CANVAS_CONFIG.HEIGHT);

    // Dessiner les sources de nourriture
    drawFoodSources(ctx, state.foodSources);

    // Dessiner le nid
    drawNest(ctx, state.nest);

    // Dessiner les obstacles
    drawObstacles(ctx, state.obstacles);

    // Dessiner les fourmis
    drawAnts(ctx, state.ants);

    // Dessiner l'aperçu selon le mode d'interaction
    if (mousePos) {
      if (interactionMode === 'add_obstacle') {
        drawObstaclePreview(ctx, mousePos.x, mousePos.y, obstacleSize, 'normal');
      } else if (interactionMode === 'add_fire') {
        drawObstaclePreview(ctx, mousePos.x, mousePos.y, obstacleSize, 'fire');
      } else if (interactionMode === 'remove_obstacle') {
        // Trouver l'obstacle sous le curseur
        const obstacle = state.obstacles.find(o => {
          const dx = o.position.x - mousePos.x;
          const dy = o.position.y - mousePos.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          return dist <= o.radius;
        });
        if (obstacle) {
          drawRemovalHighlight(ctx, obstacle.position.x, obstacle.position.y, obstacle.radius);
        }
      }
    }

    // Dessiner la légende
    drawLegend(ctx, interactionMode);
  });

  // Déterminer le curseur approprié
  const getCursor = () => {
    if (interactionMode === 'add_obstacle' || interactionMode === 'add_fire') return 'crosshair';
    if (interactionMode === 'remove_obstacle') return 'pointer';
    if (interactionMode === 'move_food') return draggedSource ? 'grabbing' : 'grab';
    return 'default';
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        width={CANVAS_CONFIG.WIDTH}
        height={CANVAS_CONFIG.HEIGHT}
        style={{
          border: '2px solid #dee2e6',
          borderRadius: '8px',
          cursor: getCursor(),
          backgroundColor: CANVAS_CONFIG.BACKGROUND_COLOR
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onClick={handleClick}
        onContextMenu={handleRightClick}
      />
    </div>
  );
};

/**
 * Dessine les sources de nourriture
 */
function drawFoodSources(ctx: CanvasRenderingContext2D, sources: FoodSource[]): void {
  for (const source of sources) {
    const { position, radius, capacity, initialCapacity, color } = source;

    // Opacité basée sur la capacité restante
    const opacity = Math.max(0.2, capacity / initialCapacity);

    // Halo de détection (transparent)
    ctx.strokeStyle = color + '40'; // 40 = ~25% opacité en hex
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Zone de nourriture
    ctx.fillStyle = color + Math.floor(opacity * 255).toString(16).padStart(2, '0');
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius * 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Contour
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Jauge circulaire
    const percent = capacity / initialCapacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius - 5, -Math.PI / 2, -Math.PI / 2 + percent * Math.PI * 2);
    ctx.stroke();

    // Texte capacité
    ctx.fillStyle = '#212529';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${capacity}`, position.x, position.y);
  }
}

/**
 * Dessine le nid
 */
function drawNest(ctx: CanvasRenderingContext2D, nest: { position: { x: number; y: number }; radius: number }): void {
  const { position, radius } = nest;

  // Ombre
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.arc(position.x + 2, position.y + 2, radius, 0, Math.PI * 2);
  ctx.fill();

  // Corps du nid
  ctx.fillStyle = NEST_COLOR;
  ctx.beginPath();
  ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Contour
  ctx.strokeStyle = '#654321';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Texture (cercles concentriques)
  ctx.strokeStyle = '#654321' + '60';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius * (i / 4), 0, Math.PI * 2);
    ctx.stroke();
  }
}

/**
 * Dessine les obstacles
 */
function drawObstacles(ctx: CanvasRenderingContext2D, obstacles: Obstacle[]): void {
  for (const obstacle of obstacles) {
    const { position, radius, type } = obstacle;
    const isFire = type === 'fire';

    // Ombre portée
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(position.x + 3, position.y + 3, radius, 0, Math.PI * 2);
    ctx.fill();

    // Corps de l'obstacle
    if (isFire) {
      // Dessiner le feu avec un gradient
      const gradient = ctx.createRadialGradient(position.x, position.y, 0, position.x, position.y, radius);
      gradient.addColorStop(0, '#ffff00');
      gradient.addColorStop(0.4, '#ff8800');
      gradient.addColorStop(0.7, FIRE_COLOR);
      gradient.addColorStop(1, FIRE_BORDER_COLOR);
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = OBSTACLE_COLOR;
    }
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Contour
    ctx.strokeStyle = isFire ? FIRE_BORDER_COLOR : OBSTACLE_BORDER_COLOR;
    ctx.lineWidth = 3;
    ctx.stroke();

    if (isFire) {
      // Animation de flammes (variations aléatoires)
      ctx.save();
      ctx.globalAlpha = 0.6 + Math.random() * 0.4;
      ctx.fillStyle = '#ff0000';
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5 + Date.now() / 1000;
        const flameX = position.x + Math.cos(angle) * (radius * 0.6);
        const flameY = position.y + Math.sin(angle) * (radius * 0.6);
        ctx.beginPath();
        ctx.arc(flameX, flameY, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else {
      // Texture (lignes diagonales pour obstacles normaux)
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = OBSTACLE_BORDER_COLOR + '60';
      ctx.lineWidth = 2;
      for (let i = -radius; i <= radius; i += 8) {
        ctx.beginPath();
        ctx.moveTo(position.x - radius + i, position.y - radius);
        ctx.lineTo(position.x + radius + i, position.y + radius);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

/**
 * Dessine les fourmis
 */
function drawAnts(ctx: CanvasRenderingContext2D, ants: Ant[]): void {
  for (const ant of ants) {
    const { position, heading, state, load } = ant;
    const color = STATE_COLORS[state];

    // Corps de la fourmi
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(position.x, position.y, SIMULATION_CONSTANTS.ANT_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Flèche de direction
    const arrowLength = 6;
    const arrowX = position.x + Math.cos(heading) * arrowLength;
    const arrowY = position.y + Math.sin(heading) * arrowLength;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(position.x, position.y);
    ctx.lineTo(arrowX, arrowY);
    ctx.stroke();

    // Point vert si porte nourriture
    if (load === 1) {
      ctx.fillStyle = '#28a745';
      ctx.beginPath();
      ctx.arc(position.x, position.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Dessine l'aperçu d'un obstacle
 */
function drawObstaclePreview(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  type: 'normal' | 'fire' = 'normal'
): void {
  const color = type === 'fire' ? FIRE_BORDER_COLOR : '#6c757d';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}

/**
 * Dessine l'aperçu de suppression
 */
function drawRemovalHighlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
): void {
  ctx.strokeStyle = '#dc3545';
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 5]);
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(x, y, radius + 5, 0, Math.PI * 2);
  ctx.stroke();

  // Dessiner une croix
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 10);
  ctx.lineTo(x + 10, y + 10);
  ctx.moveTo(x + 10, y - 10);
  ctx.lineTo(x - 10, y + 10);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/**
 * Dessine la légende
 */
function drawLegend(ctx: CanvasRenderingContext2D, mode: InteractionMode): void {
  const x = 20;
  const y = CANVAS_CONFIG.HEIGHT - 220;
  const lineHeight = 25;

  // Fond de la légende
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.strokeStyle = '#dee2e6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 10, 220, 210, 8);
  ctx.fill();
  ctx.stroke();

  // Titre
  ctx.fillStyle = '#212529';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Légende', x, y);

  let currentY = y + 25;

  // États des fourmis
  const states = [
    { label: 'Explore', color: STATE_COLORS[AntState.EXPLORE] },
    { label: 'Informée', color: STATE_COLORS[AntState.DETECTED_SOURCE] },
    { label: 'Chargée', color: STATE_COLORS[AntState.CARRY_TO_NEST] },
    { label: 'Retourne', color: STATE_COLORS[AntState.RETURN_TO_SOURCE] }
  ];

  ctx.font = '12px sans-serif';
  for (const { label, color } of states) {
    // Point coloré
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + 5, currentY + 7, 4, 0, Math.PI * 2);
    ctx.fill();

    // Texte
    ctx.fillStyle = '#212529';
    ctx.fillText(label, x + 20, currentY);
    currentY += lineHeight;
  }

  // Nid
  ctx.fillStyle = NEST_COLOR;
  ctx.beginPath();
  ctx.arc(x + 5, currentY + 7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212529';
  ctx.fillText('Nid', x + 20, currentY);
  currentY += lineHeight;

  // Obstacle
  ctx.fillStyle = OBSTACLE_COLOR;
  ctx.beginPath();
  ctx.arc(x + 5, currentY + 7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212529';
  ctx.fillText('Obstacle', x + 20, currentY);
  currentY += lineHeight;

  // Feu
  ctx.fillStyle = FIRE_COLOR;
  ctx.beginPath();
  ctx.arc(x + 5, currentY + 7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#212529';
  ctx.fillText('Feu (Défi 4)', x + 20, currentY);
  currentY += lineHeight;

  // Mode actif
  if (mode !== 'none') {
    currentY += 5;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#007bff';
    const modeTexts = {
      add_obstacle: '+ Ajouter obstacle',
      remove_obstacle: '- Supprimer obstacle',
      move_food: '↔ Déplacer nourriture',
      add_fire: '🔥 Ajouter feu',
      none: ''
    };
    ctx.fillText(modeTexts[mode], x, currentY);
  }
}
