/**
 * Système de contact social pour transmission d'information entre fourmis
 */

import type { Ant } from './types';
import { AntState, KnowledgeLevel } from './types';
import { distance } from './math';
import { randomBool } from './rng';
import { SpatialGrid } from './SpatialGrid';

export class ContactSystem {
  private contactRadius: number;
  private adoptionProbability: number;
  private contactCount: number = 0;
  private lastContactTime: number = 0;

  constructor(contactRadius: number, adoptionProbability: number) {
    this.contactRadius = contactRadius;
    this.adoptionProbability = adoptionProbability;
  }

  /**
   * Met à jour les paramètres du système
   */
  updateParams(contactRadius: number, adoptionProbability: number): void {
    this.contactRadius = contactRadius;
    this.adoptionProbability = adoptionProbability;
  }

  /**
   * Traite les contacts entre fourmis
   */
  processContacts(ants: Ant[], spatialGrid: SpatialGrid, deltaTime: number): void {
    this.lastContactTime += deltaTime;

    // Pour chaque fourmi portant de la nourriture
    for (const carrier of ants) {
      if (carrier.state !== AntState.CARRY_TO_NEST && carrier.state !== AntState.RETURN_TO_SOURCE) {
        continue;
      }

      if (carrier.knownSources.length === 0) {
        continue;
      }

      // Trouver les fourmis à proximité
      const neighbors = spatialGrid.queryNeighbors(carrier);

      for (const receiver of neighbors) {
        if (receiver.id === carrier.id) continue;

        // Vérifier si le récepteur explore sans info
        if (receiver.state !== AntState.EXPLORE) continue;
        if (receiver.knownSources.length > 0) continue;

        // Vérifier la distance
        const dist = distance(carrier.position, receiver.position);
        if (dist > this.contactRadius) continue;

        // Test probabiliste d'adoption
        if (!randomBool(this.adoptionProbability)) continue;

        // Transmission de l'information !
        this.transmitKnowledge(carrier, receiver);
        this.contactCount++;
      }
    }
  }

  /**
   * Transmet la connaissance d'une fourmi à une autre
   */
  private transmitKnowledge(from: Ant, to: Ant): void {
    // Copier les sources connues
    to.knownSources = [...from.knownSources];

    // Choisir une source cible (la première connue)
    if (to.knownSources.length > 0) {
      to.targetSource = to.knownSources[0];
    }

    // Mettre à jour le niveau de connaissance
    if (to.knowledgeLevel === KnowledgeLevel.NONE) {
      to.knowledgeLevel = KnowledgeLevel.INFORMED;
    }

    // Changer l'état vers la source
    to.state = AntState.RETURN_TO_SOURCE;
  }

  /**
   * Calcule les contacts par minute
   */
  getContactsPerMinute(): number {
    if (this.lastContactTime === 0) return 0;
    return (this.contactCount * 60) / this.lastContactTime;
  }

  /**
   * Réinitialise les compteurs
   */
  reset(): void {
    this.contactCount = 0;
    this.lastContactTime = 0;
  }

  /**
   * Retourne le nombre total de contacts
   */
  getTotalContacts(): number {
    return this.contactCount;
  }
}
