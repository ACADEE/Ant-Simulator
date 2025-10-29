/**
 * Système de gestion des phéromones
 */

import type { Pheromone, Ant, Vector2D } from './types';
import { AntState, PHEROMONE_CONSTANTS } from './types';

/**
 * Crée une nouvelle phéromone
 */
export function createPheromone(
  id: number,
  position: Vector2D,
  time: number
): Pheromone {
  return {
    id,
    position: { x: position.x, y: position.y },
    intensity: PHEROMONE_CONSTANTS.INITIAL_INTENSITY,
    radius: PHEROMONE_CONSTANTS.RADIUS,
    createdAt: time
  };
}

/**
 * Met à jour les phéromones (décroissance)
 */
export function updatePheromones(
  pheromones: Pheromone[],
  deltaTime: number
): Pheromone[] {
  // Diminuer l'intensité de toutes les phéromones
  const updated = pheromones.map(p => ({
    ...p,
    intensity: Math.max(0, p.intensity - PHEROMONE_CONSTANTS.DECAY_RATE * deltaTime)
  }));

  // Supprimer les phéromones trop faibles
  return updated.filter(p => p.intensity >= PHEROMONE_CONSTANTS.MIN_INTENSITY);
}

/**
 * Dépose des phéromones pour une fourmi si nécessaire
 */
export function depositPheromones(
  ant: Ant,
  pheromones: Pheromone[],
  currentTime: number,
  lastDepositTime: Map<number, number>
): Pheromone[] {
  // Les fourmis déposent des phéromones uniquement quand elles portent de la nourriture
  if (ant.state !== AntState.CARRY_TO_NEST) {
    return pheromones;
  }

  // Vérifier l'intervalle de dépôt
  const lastDeposit = lastDepositTime.get(ant.id) || 0;
  if (currentTime - lastDeposit < PHEROMONE_CONSTANTS.DEPOSIT_INTERVAL) {
    return pheromones;
  }

  // Mettre à jour le temps du dernier dépôt
  lastDepositTime.set(ant.id, currentTime);

  // Créer une nouvelle phéromone
  const newPheromone = createPheromone(
    pheromones.length > 0 ? Math.max(...pheromones.map(p => p.id)) + 1 : 0,
    ant.position,
    currentTime
  );

  return [...pheromones, newPheromone];
}

/**
 * Efface les phéromones dans une zone
 */
export function erasePheromones(
  pheromones: Pheromone[],
  position: Vector2D,
  radius: number
): Pheromone[] {
  return pheromones.filter(p => {
    const dx = p.position.x - position.x;
    const dy = p.position.y - position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance > radius;
  });
}
