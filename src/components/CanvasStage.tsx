/**
 * Composant Canvas pour le rendu visuel de la simulation
 */

import React, { useRef, useEffect } from 'react';
import type { SimulationState, Ant, FoodSource, Obstacle, Pheromone } from '../simulation/types';
import {
  AntState,
  STATE_COLORS,
  NEST_COLOR,
  OBSTACLE_COLOR,
  OBSTACLE_BORDER_COLOR,
  PHEROMONE_COLOR,
  CANVAS_CONFIG,
  SIMULATION_CONSTANTS
} from '../simulation/types';

interface CanvasStageProps {
  state: SimulationState;
  obstacleMode: boolean;
  obstacleSize: number;
  activityMode: boolean;
  eraseRadius: number;
  onCanvasClick?: (x: number, y: number) => void;
  onCanvasMove?: (x: number, y: number) => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  state,
  obstacleMode,
  obstacleSize,
  activityMode,
  eraseRadius,
  onCanvasClick,
  onCanvasMove
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = React.useState<{ x: number; y: number } | null>(null);

  // Gérer le mouvement de la souris pour l'aperçu d'obstacle ou l'effacement
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (obstacleMode || activityMode) {
      setMousePos({ x, y });
    } else {
      setMousePos(null);
    }

    // Appeler onCanvasMove si en mode activité
    if (activityMode && onCanvasMove) {
      onCanvasMove(x, y);
    }
  };

  const handleMouseLeave = () => {
    setMousePos(null);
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

    // Dessiner les phéromones en premier (arrière-plan)
    drawPheromones(ctx, state.pheromones);

    // Dessiner les sources de nourriture
    drawFoodSources(ctx, state.foodSources);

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

    // Dessiner le cercle d'effacement si en mode activité
    if (activityMode && mousePos) {
      drawEraseCircle(ctx, mousePos.x, mousePos.y, eraseRadius);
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
          cursor: obstacleMode ? 'crosshair' : activityMode ? 'none' : 'default',
          backgroundColor: CANVAS_CONFIG.BACKGROUND_COLOR
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
      />
    </div>
  );
};

/**
 * Dessine les phéromones avec effet flou bleu diffus
 */
function drawPheromones(ctx: CanvasRenderingContext2D, pheromones: Pheromone[]): void {
  // Sauvegarder l'état du contexte
  ctx.save();

  // Activer le flou pour un effet diffus
  ctx.filter = 'blur(8px)';

  for (const pheromone of pheromones) {
    const { position, intensity, radius } = pheromone;

    // Créer un gradient radial pour l'effet diffus
    const gradient = ctx.createRadialGradient(
      position.x, position.y, 0,
      position.x, position.y, radius
    );

    // Centre plus opaque, bords transparents
    const alpha = intensity * 0.4; // Opacité max de 40%
    gradient.addColorStop(0, `${PHEROMONE_COLOR}${Math.floor(alpha * 255).toString(16).padStart(2, '0')}`);
    gradient.addColorStop(0.5, `${PHEROMONE_COLOR}${Math.floor(alpha * 0.5 * 255).toString(16).padStart(2, '0')}`);
    gradient.addColorStop(1, `${PHEROMONE_COLOR}00`); // Transparent

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(position.x, position.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Restaurer l'état du contexte
  ctx.restore();
}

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
 * Dessine le cercle d'effacement pour le mode activité
 */
function drawEraseCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
): void {
  // Cercle extérieur
  ctx.strokeStyle = '#007bff';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Remplissage semi-transparent
  ctx.fillStyle = 'rgba(0, 123, 255, 0.1)';
  ctx.fill();

  // Croix au centre
  ctx.strokeStyle = '#007bff';
  ctx.lineWidth = 2;
  const crossSize = 10;
  ctx.beginPath();
  ctx.moveTo(x - crossSize, y);
  ctx.lineTo(x + crossSize, y);
  ctx.moveTo(x, y - crossSize);
  ctx.lineTo(x, y + crossSize);
  ctx.stroke();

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
