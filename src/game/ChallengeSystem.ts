/**
 * Système de défis gamifiés
 */

export const ChallengeId = {
  DETECTOR_PANNE: 'detector_panne',
  TEMPETE_PHEROMONES: 'tempete_pheromones',
  MUTATION_COMPORTEMENTALE: 'mutation_comportementale',
  SOURCE_MIRACULEE: 'source_miraculee',
  SAUVEUR_NID: 'sauveur_nid'
} as const;

export type ChallengeId = typeof ChallengeId[keyof typeof ChallengeId];

export const ChallengeStatus = {
  LOCKED: 'locked',
  UNLOCKED: 'unlocked',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
} as const;

export type ChallengeStatus = typeof ChallengeStatus[keyof typeof ChallengeStatus];

export interface Challenge {
  id: ChallengeId;
  title: string;
  icon: string;
  description: string;
  objective: string;
  pedagogicalGoal: string;
  status: ChallengeStatus;
  completionCriteria: CompletionCriteria;
  progress: number; // 0-100
}

export interface CompletionCriteria {
  type: 'food_collected' | 'time_survived' | 'ants_informed' | 'new_paths' | 'custom';
  target: number;
  currentValue: number;
}

export interface GameState {
  currentChallenge: ChallengeId | null;
  challenges: Map<ChallengeId, Challenge>;
  totalScore: number;
  unlockedIdleMode: boolean;
}

export class ChallengeSystem {
  private gameState: GameState;

  constructor() {
    this.gameState = this.initializeGameState();
  }

  /**
   * Initialise l'état du jeu avec tous les défis
   */
  private initializeGameState(): GameState {
    const challenges = new Map<ChallengeId, Challenge>();

    // Défi 1: Le Détecteur de Panne
    challenges.set(ChallengeId.DETECTOR_PANNE, {
      id: ChallengeId.DETECTOR_PANNE,
      title: 'Le Détecteur de Panne',
      icon: '🚧',
      description: 'Testez la résilience du groupe en plaçant un obstacle géant sur le chemin des fourmis.',
      objective: 'Collectez 50 unités de nourriture malgré l\'obstacle',
      pedagogicalGoal: 'Comprendre la tolérance aux pannes et la redondance dans les systèmes distribués',
      status: ChallengeStatus.UNLOCKED,
      completionCriteria: {
        type: 'food_collected',
        target: 50,
        currentValue: 0
      },
      progress: 0
    });

    // Défi 2: La Tempête de phéromones
    challenges.set(ChallengeId.TEMPETE_PHEROMONES, {
      id: ChallengeId.TEMPETE_PHEROMONES,
      title: 'La Tempête de phéromones',
      icon: '🌦️',
      description: 'Simulez une perte de repères en effaçant les phéromones d\'une zone.',
      objective: 'Les fourmis doivent reconstruire 80% de leur réseau de connaissances',
      pedagogicalGoal: 'Montrer l\'effet d\'une perturbation brutale sur la mémoire collective',
      status: ChallengeStatus.LOCKED,
      completionCriteria: {
        type: 'ants_informed',
        target: 80,
        currentValue: 0
      },
      progress: 0
    });

    // Défi 3: Mutation comportementale
    challenges.set(ChallengeId.MUTATION_COMPORTEMENTALE, {
      id: ChallengeId.MUTATION_COMPORTEMENTALE,
      title: 'Mutation comportementale',
      icon: '🔮',
      description: 'Modifiez la probabilité d\'adoption pour observer la dynamique globale.',
      objective: 'Comparez deux simulations avec adoption 20% vs 80%',
      pedagogicalGoal: 'Comprendre le rôle de la diffusion d\'information dans la stabilisation',
      status: ChallengeStatus.LOCKED,
      completionCriteria: {
        type: 'custom',
        target: 2,
        currentValue: 0
      },
      progress: 0
    });

    // Défi 4: La Source Miraculée
    challenges.set(ChallengeId.SOURCE_MIRACULEE, {
      id: ChallengeId.SOURCE_MIRACULEE,
      title: 'La Source Miraculée',
      icon: '🧭',
      description: 'Ajoutez une seconde source plus proche pour observer la compétition.',
      objective: 'Observez la migration du flux vers la meilleure source',
      pedagogicalGoal: 'Comprendre l\'optimisation émergente sans plan central',
      status: ChallengeStatus.LOCKED,
      completionCriteria: {
        type: 'custom',
        target: 1,
        currentValue: 0
      },
      progress: 0
    });

    // Défi 5: Le Sauveur du Nid
    challenges.set(ChallengeId.SAUVEUR_NID, {
      id: ChallengeId.SAUVEUR_NID,
      title: 'Le Sauveur du Nid',
      icon: '🔥',
      description: 'Déclenchez une alerte autour du nid pour tester la coordination.',
      objective: 'Survivez 60 secondes avec une zone interdite autour du nid',
      pedagogicalGoal: 'Illustrer la coordination collective sous contrainte',
      status: ChallengeStatus.LOCKED,
      completionCriteria: {
        type: 'time_survived',
        target: 60,
        currentValue: 0
      },
      progress: 0
    });

    return {
      currentChallenge: null,
      challenges,
      totalScore: 0,
      unlockedIdleMode: false
    };
  }

  /**
   * Démarre un défi
   */
  startChallenge(challengeId: ChallengeId): boolean {
    const challenge = this.gameState.challenges.get(challengeId);

    if (!challenge || challenge.status === ChallengeStatus.LOCKED) {
      return false;
    }

    challenge.status = ChallengeStatus.IN_PROGRESS;
    challenge.completionCriteria.currentValue = 0;
    challenge.progress = 0;
    this.gameState.currentChallenge = challengeId;

    return true;
  }

  /**
   * Met à jour la progression d'un défi
   */
  updateProgress(challengeId: ChallengeId, value: number): void {
    const challenge = this.gameState.challenges.get(challengeId);

    if (!challenge || challenge.status !== ChallengeStatus.IN_PROGRESS) {
      return;
    }

    challenge.completionCriteria.currentValue = value;
    challenge.progress = Math.min(
      100,
      (value / challenge.completionCriteria.target) * 100
    );

    // Vérifier si le défi est complété
    if (challenge.progress >= 100) {
      this.completeChallenge(challengeId);
    }
  }

  /**
   * Complète un défi et débloque le suivant
   */
  private completeChallenge(challengeId: ChallengeId): void {
    const challenge = this.gameState.challenges.get(challengeId);

    if (!challenge) return;

    challenge.status = ChallengeStatus.COMPLETED;
    challenge.progress = 100;
    this.gameState.totalScore += 100;

    // Débloquer le défi suivant
    const challengeOrder = [
      ChallengeId.DETECTOR_PANNE,
      ChallengeId.TEMPETE_PHEROMONES,
      ChallengeId.MUTATION_COMPORTEMENTALE,
      ChallengeId.SOURCE_MIRACULEE,
      ChallengeId.SAUVEUR_NID
    ];

    const currentIndex = challengeOrder.indexOf(challengeId);
    if (currentIndex < challengeOrder.length - 1) {
      const nextChallengeId = challengeOrder[currentIndex + 1];
      const nextChallenge = this.gameState.challenges.get(nextChallengeId);

      if (nextChallenge) {
        nextChallenge.status = ChallengeStatus.UNLOCKED;
      }
    }

    // Si tous les défis sont complétés, débloquer le mode idle
    if (this.areAllChallengesCompleted()) {
      this.gameState.unlockedIdleMode = true;
    }
  }

  /**
   * Vérifie si tous les défis sont complétés
   */
  private areAllChallengesCompleted(): boolean {
    for (const challenge of this.gameState.challenges.values()) {
      if (challenge.status !== ChallengeStatus.COMPLETED) {
        return false;
      }
    }
    return true;
  }

  /**
   * Réinitialise un défi
   */
  resetChallenge(challengeId: ChallengeId): void {
    const challenge = this.gameState.challenges.get(challengeId);

    if (!challenge) return;

    if (challenge.status !== ChallengeStatus.LOCKED) {
      challenge.status = ChallengeStatus.UNLOCKED;
      challenge.completionCriteria.currentValue = 0;
      challenge.progress = 0;
    }

    if (this.gameState.currentChallenge === challengeId) {
      this.gameState.currentChallenge = null;
    }
  }

  /**
   * Obtient l'état du jeu
   */
  getGameState(): GameState {
    return this.gameState;
  }

  /**
   * Obtient un défi spécifique
   */
  getChallenge(challengeId: ChallengeId): Challenge | undefined {
    return this.gameState.challenges.get(challengeId);
  }

  /**
   * Obtient le défi actuel
   */
  getCurrentChallenge(): Challenge | null {
    if (!this.gameState.currentChallenge) return null;
    return this.gameState.challenges.get(this.gameState.currentChallenge) || null;
  }

  /**
   * Obtient tous les défis
   */
  getAllChallenges(): Challenge[] {
    return Array.from(this.gameState.challenges.values());
  }

  /**
   * Force la complétion d'un défi (pour tests)
   */
  forceCompleteChallenge(challengeId: ChallengeId): void {
    this.completeChallenge(challengeId);
  }
}
