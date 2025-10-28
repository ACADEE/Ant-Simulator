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
  CANVAS_CONFIG,
  SIMULATION_CONSTANTS
} from '../simulation/types';

interface CanvasStageProps {
  state: SimulationState;
  obstacleMode: boolean;
  obstacleSize: number;
  onCanvasClick?: (x: number, y: number) => void;
  onFoodSourceMove?: (sourceId: number, newX: number, newY: number) => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  state,
  obstacleMode,
  obstacleSize,
  onCanvasClick,
  onFoodSourceMove
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = React.useState<{ x: number; y: number } | null>(null);
  const [draggingSource, setDraggingSource] = React.useState<number | null>(null);
  const [dragOffset, setDragOffset] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Vérifie si la souris est sur une zone de nourriture
  const getFoodSourceAtPosition = (x: number, y: number): FoodSource | null => {
    for (const source of state.foodSources) {
      const dx = x - source.position.x;
      const dy = y - source.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= source.radius) {
        return source;
      }
    }
    return null;
  };

  // Gérer le début du glisser-déposer
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (obstacleMode) return; // Pas de drag en mode obstacle

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const source = getFoodSourceAtPosition(x, y);
    if (source) {
      setDraggingSource(source.id);
      setDragOffset({
        x: x - source.position.x,
        y: y - source.position.y
      });
    }
  };

  // Gérer le mouvement de la souris
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Si on est en train de déplacer une source
    if (draggingSource !== null && onFoodSourceMove) {
      const newX = x - dragOffset.x;
      const newY = y - dragOffset.y;
      onFoodSourceMove(draggingSource, newX, newY);
      return;
    }

    // Sinon, gérer l'aperçu d'obstacle
    if (obstacleMode) {
      setMousePos({ x, y });
    } else {
      // Afficher le curseur différent si on survole une zone de nourriture
      const source = getFoodSourceAtPosition(x, y);
      if (source) {
        canvas.style.cursor = 'move';
      } else {
        canvas.style.cursor = 'default';
      }
    }
  };

  // Gérer la fin du glisser-déposer
  const handleMouseUp = () => {
    setDraggingSource(null);
  };

  const handleMouseLeave = () => {
    setMousePos(null);
    setDraggingSource(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!obstacleMode || !onCanvasClick) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onCanvasClick(x, y);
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
    drawFoodSources(ctx, state.foodSources, draggingSource);

    // Dessiner le nid
    drawNest(ctx, state.nest);

    // Dessiner les obstacles
    drawObstacles(ctx, state.obstacles);

    // Dessiner les fourmis
    drawAnts(ctx, state.ants);

    // Dessiner l'aperçu d'obstacle si en mode obstacle
    if (obstacleMode && mousePos) {
      drawObstaclePreview(ctx, mousePos.x, mousePos.y, obstacleSize);
    }

    // Dessiner la légende
    drawLegend(ctx);
  });

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <canvas
        ref={canvasRef}
        width={CANVAS_CONFIG.WIDTH}
        height={CANVAS_CONFIG.HEIGHT}
        style={{
          border: '2px solid #dee2e6',
          borderRadius: '8px',
          cursor: obstacleMode ? 'crosshair' : 'default',
          backgroundColor: CANVAS_CONFIG.BACKGROUND_COLOR
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      />
    </div>
  );
};

/**
 * Dessine les sources de nourriture
 */
function drawFoodSources(ctx: CanvasRenderingContext2D, sources: FoodSource[], draggingSourceId: number | null = null): void {
  for (const source of sources) {
    const { position, radius, capacity, initialCapacity, color, id } = source;
    const isDragging = id === draggingSourceId;

    // Opacité basée sur la capacité restante
    const opacity = Math.max(0.2, capacity / initialCapacity);

    // Si la source est en cours de déplacement, ajouter un halo lumineux
    if (isDragging) {
      ctx.strokeStyle = color + '60';
      ctx.lineWidth = 4;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(position.x, position.y, radius + 10, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = color + '30';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(position.x, position.y, radius + 15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Halo de détection (transparent)
    ctx.strokeStyle = color + '40'; // 40 = ~25% opacité en hex
    ctx.lineWidth = isDragging ? 3 : 2;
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
    ctx.lineWidth = isDragging ? 4 : 2;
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
    const { position, radius } = obstacle;

    // Ombre portée
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(position.x + 3, position.y + 3, radius, 0, Math.PI * 2);
    ctx.fill();

    // Corps de l'obstacle
    ctx.fillStyle = OBSTACLE_COLOR;
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Contour
    ctx.strokeStyle = OBSTACLE_BORDER_COLOR;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Texture (lignes diagonales)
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
  radius: number
): void {
  ctx.strokeStyle = '#dc3545';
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
 * Dessine la légende
 */
function drawLegend(ctx: CanvasRenderingContext2D): void {
  const x = 20;
  const y = CANVAS_CONFIG.HEIGHT - 180;
  const lineHeight = 25;

  // Fond de la légende
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.strokeStyle = '#dee2e6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 10, y - 10, 200, 170, 8);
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
}
