/**
 * Grille spatiale pour optimisation des détections de collision
 * Réduit la complexité de O(n²) à O(n×k) où k est le nombre moyen de voisins
 */

import type { Ant, Vector2D } from './types';

export class SpatialGrid {
  private cellSize: number;
  private cols: number;
  private rows: number;
  private cells: Map<string, Ant[]>;

  constructor(width: number, height: number, cellSize: number = 20) {
    this.cellSize = cellSize;
    this.cols = Math.ceil(width / cellSize);
    this.rows = Math.ceil(height / cellSize);
    this.cells = new Map();
  }

  /**
   * Réinitialise la grille
   */
  clear(): void {
    this.cells.clear();
  }

  /**
   * Calcule la clé de cellule pour une position
   */
  private getCellKey(x: number, y: number): string {
    const col = Math.floor(x / this.cellSize);
    const row = Math.floor(y / this.cellSize);
    return `${col},${row}`;
  }

  /**
   * Ajoute une fourmi à la grille
   */
  insert(ant: Ant): void {
    const key = this.getCellKey(ant.position.x, ant.position.y);
    if (!this.cells.has(key)) {
      this.cells.set(key, []);
    }
    this.cells.get(key)!.push(ant);
  }

  /**
   * Récupère toutes les fourmis dans un rayon donné
   */
  queryRadius(position: Vector2D, radius: number): Ant[] {
    const result: Ant[] = [];

    // Calculer les cellules à vérifier
    const minCol = Math.max(0, Math.floor((position.x - radius) / this.cellSize));
    const maxCol = Math.min(this.cols - 1, Math.floor((position.x + radius) / this.cellSize));
    const minRow = Math.max(0, Math.floor((position.y - radius) / this.cellSize));
    const maxRow = Math.min(this.rows - 1, Math.floor((position.y + radius) / this.cellSize));

    // Parcourir les cellules voisines
    for (let col = minCol; col <= maxCol; col++) {
      for (let row = minRow; row <= maxRow; row++) {
        const key = `${col},${row}`;
        const cellAnts = this.cells.get(key);
        if (cellAnts) {
          result.push(...cellAnts);
        }
      }
    }

    return result;
  }

  /**
   * Récupère les fourmis dans la même cellule et les cellules adjacentes
   */
  queryNeighbors(ant: Ant): Ant[] {
    const col = Math.floor(ant.position.x / this.cellSize);
    const row = Math.floor(ant.position.y / this.cellSize);
    const result: Ant[] = [];

    // Parcourir la cellule actuelle et les 8 voisines
    for (let dc = -1; dc <= 1; dc++) {
      for (let dr = -1; dr <= 1; dr++) {
        const neighborCol = col + dc;
        const neighborRow = row + dr;

        if (
          neighborCol >= 0 &&
          neighborCol < this.cols &&
          neighborRow >= 0 &&
          neighborRow < this.rows
        ) {
          const key = `${neighborCol},${neighborRow}`;
          const cellAnts = this.cells.get(key);
          if (cellAnts) {
            result.push(...cellAnts);
          }
        }
      }
    }

    return result;
  }

  /**
   * Récupère toutes les fourmis dans une cellule spécifique
   */
  getCell(x: number, y: number): Ant[] {
    const key = this.getCellKey(x, y);
    return this.cells.get(key) || [];
  }

  /**
   * Compte le nombre total de fourmis dans la grille
   */
  count(): number {
    let total = 0;
    for (const cell of this.cells.values()) {
      total += cell.length;
    }
    return total;
  }

  /**
   * Retourne des statistiques sur la grille
   */
  getStats(): {
    totalCells: number;
    occupiedCells: number;
    totalAnts: number;
    avgAntsPerCell: number;
    maxAntsInCell: number;
  } {
    const occupiedCells = this.cells.size;
    const totalAnts = this.count();
    let maxAnts = 0;

    for (const cell of this.cells.values()) {
      maxAnts = Math.max(maxAnts, cell.length);
    }

    return {
      totalCells: this.cols * this.rows,
      occupiedCells,
      totalAnts,
      avgAntsPerCell: occupiedCells > 0 ? totalAnts / occupiedCells : 0,
      maxAntsInCell: maxAnts
    };
  }
}
