/**
 * Système de phéromones pour la communication indirecte entre fourmis
 */

import type { Vector2D, Ant } from './types';
import { AntState, KnowledgeLevel } from './types';
import * as math from './math';

export interface PheromoneTrail {
  position: Vector2D;
  intensity: number;       // 0-1, 1 = frais
  timestamp: number;       // Quand elle a été créée
  sourceId: number | null; // Source associée
}

export class PheromoneSystem {
  private trails: PheromoneTrail[] = [];
  private gridSize: number = 20; // Taille de la grille spatiale
  private grid: Map<string, PheromoneTrail[]> = new Map();
  private decayRate: number = 0.3; // Perte d'intensité par seconde
  private minIntensity: number = 0.1; // Seuil minimum avant suppression
  private maxTrails: number = 5000; // Maximum de trails
  private dropInterval: number = 0.1; // Interval entre les dépôts (secondes)
  private lastDropTime: Map<number, number> = new Map(); // antId -> timestamp
  private detectionRadius: number = 15; // Rayon de détection des phéromones

  constructor(
    decayRate: number = 0.3,
    detectionRadius: number = 15
  ) {
    this.decayRate = decayRate;
    this.detectionRadius = detectionRadius;
  }

  /**
   * Ajoute une trace de phéromone
   */
  addTrail(position: Vector2D, sourceId: number | null = null): void {
    const trail: PheromoneTrail = {
      position: { ...position },
      intensity: 1.0,
      timestamp: Date.now() / 1000,
      sourceId
    };

    this.trails.push(trail);

    // Ajouter à la grille spatiale
    const key = this.getGridKey(position);
    const cell = this.grid.get(key) || [];
    cell.push(trail);
    this.grid.set(key, cell);

    // Limiter le nombre total de trails
    if (this.trails.length > this.maxTrails) {
      const removed = this.trails.shift();
      if (removed) {
        this.removeFromGrid(removed);
      }
    }
  }

  /**
   * Dépose des phéromones pour les fourmis en mission
   */
  updateAnts(ants: Ant[], currentTime: number): void {
    for (const ant of ants) {
      // Seules les fourmis en mission déposent des phéromones
      if (
        ant.state === AntState.CARRY_TO_NEST ||
        ant.state === AntState.RETURN_TO_SOURCE
      ) {
        const lastDrop = this.lastDropTime.get(ant.id) || 0;

        // Vérifier si assez de temps s'est écoulé
        if (currentTime - lastDrop >= this.dropInterval) {
          this.addTrail(ant.position, ant.targetSource?.id || null);
          this.lastDropTime.set(ant.id, currentTime);
        }
      }
    }
  }

  /**
   * Met à jour et dissipe les phéromones
   */
  update(deltaTime: number): void {
    const decayAmount = this.decayRate * deltaTime;

    // Filtrer et mettre à jour les trails
    this.trails = this.trails.filter(trail => {
      trail.intensity -= decayAmount;
      return trail.intensity >= this.minIntensity;
    });

    // Reconstruire la grille
    this.rebuildGrid();
  }

  /**
   * Détecte si une fourmi entre en contact avec des phéromones
   * et l'informe si c'est le cas
   */
  detectPheromones(ant: Ant): boolean {
    // Seules les fourmis non informées peuvent apprendre des phéromones
    if (ant.knowledgeLevel !== KnowledgeLevel.NONE) {
      return false;
    }

    // Ne pas apprendre si déjà en train de porter de la nourriture
    if (ant.state === AntState.CARRY_TO_NEST) {
      return false;
    }

    // Chercher les phéromones proches
    const nearbyTrails = this.getTrailsNear(ant.position, this.detectionRadius);

    if (nearbyTrails.length === 0) {
      return false;
    }

    // Trouver la phéromone la plus forte
    const strongest = nearbyTrails.reduce((max, trail) =>
      trail.intensity > max.intensity ? trail : max
    );

    // Si la phéromone est assez forte, la fourmi devient informée
    if (strongest.intensity > 0.3) {
      // La fourmi apprend l'existence d'une source via la phéromone
      ant.knowledgeLevel = KnowledgeLevel.INFORMED;
      return true;
    }

    return false;
  }

  /**
   * Efface toutes les phéromones dans une zone
   */
  clearArea(center: Vector2D, radius: number): number {
    let cleared = 0;

    this.trails = this.trails.filter(trail => {
      const dist = math.distance(trail.position, center);
      if (dist <= radius) {
        cleared++;
        return false;
      }
      return true;
    });

    this.rebuildGrid();
    return cleared;
  }

  /**
   * Efface toutes les phéromones
   */
  clearAll(): void {
    this.trails = [];
    this.grid.clear();
    this.lastDropTime.clear();
  }

  /**
   * Obtient toutes les trails pour l'affichage
   */
  getTrails(): PheromoneTrail[] {
    return this.trails;
  }

  /**
   * Obtient les trails proches d'une position
   */
  private getTrailsNear(position: Vector2D, radius: number): PheromoneTrail[] {
    const nearby: PheromoneTrail[] = [];
    const gridRadius = Math.ceil(radius / this.gridSize);

    const centerX = Math.floor(position.x / this.gridSize);
    const centerY = Math.floor(position.y / this.gridSize);

    // Parcourir les cellules voisines
    for (let dx = -gridRadius; dx <= gridRadius; dx++) {
      for (let dy = -gridRadius; dy <= gridRadius; dy++) {
        const key = `${centerX + dx},${centerY + dy}`;
        const cell = this.grid.get(key);

        if (cell) {
          for (const trail of cell) {
            const dist = math.distance(position, trail.position);
            if (dist <= radius) {
              nearby.push(trail);
            }
          }
        }
      }
    }

    return nearby;
  }

  /**
   * Obtient la clé de grille pour une position
   */
  private getGridKey(position: Vector2D): string {
    const x = Math.floor(position.x / this.gridSize);
    const y = Math.floor(position.y / this.gridSize);
    return `${x},${y}`;
  }

  /**
   * Retire une trail de la grille
   */
  private removeFromGrid(trail: PheromoneTrail): void {
    const key = this.getGridKey(trail.position);
    const cell = this.grid.get(key);

    if (cell) {
      const index = cell.indexOf(trail);
      if (index !== -1) {
        cell.splice(index, 1);
      }

      if (cell.length === 0) {
        this.grid.delete(key);
      }
    }
  }

  /**
   * Reconstruit la grille spatiale
   */
  private rebuildGrid(): void {
    this.grid.clear();

    for (const trail of this.trails) {
      const key = this.getGridKey(trail.position);
      const cell = this.grid.get(key) || [];
      cell.push(trail);
      this.grid.set(key, cell);
    }
  }

  /**
   * Met à jour les paramètres
   */
  updateParams(decayRate?: number, detectionRadius?: number): void {
    if (decayRate !== undefined) {
      this.decayRate = decayRate;
    }
    if (detectionRadius !== undefined) {
      this.detectionRadius = detectionRadius;
    }
  }

  /**
   * Réinitialise le système
   */
  reset(): void {
    this.clearAll();
  }

  /**
   * Obtient le nombre de trails actives
   */
  getTrailCount(): number {
    return this.trails.length;
  }
}
