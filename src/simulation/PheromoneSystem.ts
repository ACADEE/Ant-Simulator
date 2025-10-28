/**
 * Système de phéromones pour la transmission d'information indirecte
 */

import type { Ant, Pheromone, Vector2D } from './types';
import { AntState, KnowledgeLevel, SIMULATION_CONSTANTS } from './types';
import { distance } from './math';
import { getRng } from './rng';

export class PheromoneSystem {
  private pheromones: Pheromone[] = [];
  private antLastDeposit: Map<number, number> = new Map(); // ID fourmi -> dernier dépôt

  /**
   * Met à jour le système de phéromones
   */
  update(ants: Ant[], deltaTime: number, currentTime: number): void {
    // 1. Les fourmis en mission déposent des phéromones
    this.depositPheromones(ants, deltaTime, currentTime);

    // 2. Les fourmis peuvent être informées par les phéromones
    this.detectPheromones(ants);

    // 3. Les phéromones se dissipent avec le temps
    this.decayPheromones(deltaTime);

    // 4. Nettoyer les phéromones trop faibles
    this.cleanupPheromones();
  }

  /**
   * Les fourmis en mission déposent des phéromones
   */
  private depositPheromones(ants: Ant[], _deltaTime: number, currentTime: number): void {
    for (const ant of ants) {
      // Seules les fourmis en mission (informées ou expérimentées) déposent des phéromones
      const isOnMission =
        ant.knowledgeLevel === KnowledgeLevel.INFORMED ||
        ant.knowledgeLevel === KnowledgeLevel.EXPERIENCED;

      const isActiveState =
        ant.state === AntState.RETURN_TO_SOURCE || ant.state === AntState.CARRY_TO_NEST;

      if (!isOnMission || !isActiveState) continue;

      // Vérifier l'intervalle de dépôt
      const lastDeposit = this.antLastDeposit.get(ant.id) || 0;
      if (currentTime - lastDeposit < SIMULATION_CONSTANTS.PHEROMONE_DEPOSIT_INTERVAL) {
        continue;
      }

      // Déposer une phéromone à la position actuelle
      this.addPheromone(ant.position, currentTime);
      this.antLastDeposit.set(ant.id, currentTime);
    }
  }

  /**
   * Ajoute une nouvelle phéromone ou renforce une existante
   */
  private addPheromone(position: Vector2D, currentTime: number): void {
    // Chercher une phéromone proche existante
    for (const pheromone of this.pheromones) {
      if (distance(pheromone.position, position) < SIMULATION_CONSTANTS.PHEROMONE_RADIUS) {
        // Renforcer la phéromone existante
        pheromone.intensity = Math.min(1, pheromone.intensity + 0.3);
        pheromone.lastRefresh = currentTime;
        return;
      }
    }

    // Créer une nouvelle phéromone
    this.pheromones.push({
      position: { ...position },
      intensity: 1.0,
      lastRefresh: currentTime
    });
  }

  /**
   * Les fourmis détectent et sont influencées par les phéromones
   */
  private detectPheromones(ants: Ant[]): void {
    const random = getRng();

    for (const ant of ants) {
      // Seules les fourmis non informées peuvent être influencées
      if (ant.knowledgeLevel !== KnowledgeLevel.NONE) continue;
      if (ant.state !== AntState.EXPLORE) continue;

      // Chercher des phéromones à proximité
      for (const pheromone of this.pheromones) {
        if (distance(ant.position, pheromone.position) < SIMULATION_CONSTANTS.PHEROMONE_DETECTION_RADIUS) {
          // Probabilité d'adoption basée sur l'intensité de la phéromone
          const adoptionChance =
            SIMULATION_CONSTANTS.PHEROMONE_ADOPTION_PROBABILITY * pheromone.intensity;

          if (random() < adoptionChance) {
            // La fourmi devient informée via phéromones !
            // On lui donne la connaissance qu'il y a de la nourriture quelque part
            ant.knowledgeLevel = KnowledgeLevel.INFORMED;
            // Note: elle ne connaît pas encore la position exacte des sources,
            // mais sera plus réceptive aux contacts sociaux
            break; // Une seule adoption par frame
          }
        }
      }
    }
  }

  /**
   * Les phéromones se dissipent avec le temps
   */
  private decayPheromones(deltaTime: number): void {
    const decayAmount = SIMULATION_CONSTANTS.PHEROMONE_DECAY_RATE * deltaTime;

    for (const pheromone of this.pheromones) {
      pheromone.intensity -= decayAmount;
      pheromone.intensity = Math.max(0, pheromone.intensity);
    }
  }

  /**
   * Supprime les phéromones trop faibles
   */
  private cleanupPheromones(): void {
    this.pheromones = this.pheromones.filter(p => p.intensity > 0.01);
  }

  /**
   * Retourne toutes les phéromones actives
   */
  getPheromones(): Pheromone[] {
    return this.pheromones;
  }

  /**
   * Réinitialise le système
   */
  reset(): void {
    this.pheromones = [];
    this.antLastDeposit.clear();
  }

  /**
   * Efface les phéromones dans une zone (pour la gamification)
   */
  clearPheromonesInArea(center: Vector2D, radius: number): void {
    this.pheromones = this.pheromones.filter(
      p => distance(p.position, center) > radius
    );
  }

  /**
   * Efface toutes les phéromones
   */
  clearAllPheromones(): void {
    this.pheromones = [];
  }
}
