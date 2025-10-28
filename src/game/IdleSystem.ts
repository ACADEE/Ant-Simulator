/**
 * Système idle/incremental pour "Essaim"
 */

export const ResourceType = {
  FOOD: 'food',                   // Nourriture (base)
  ENERGY: 'energy',               // Énergie computationnelle
  PHEROMONES: 'pheromones',       // Phéromones (mémoire collective)
  DATA: 'data',                   // Données (apprentissage IA)
  IDEAS: 'ideas',                 // Idées (civilisation)
  QUANTUM_ENERGY: 'quantum_energy' // Énergie quantique (cosmique)
}

export type ResourceType = typeof ResourceType[keyof typeof ResourceType];

export const UpgradeType = {
  // Biologique
  CONTACT_RANGE: 'contact_range',
  ANT_SPEED: 'ant_speed',
  SWARM_SIZE: 'swarm_size',

  // Organisé
  PHEROMONE_STRENGTH: 'pheromone_strength',
  MEMORY_DURATION: 'memory_duration',

  // Intelligent
  AI_PREDICTION: 'ai_prediction',
  PATH_OPTIMIZATION: 'path_optimization',

  // Conscient
  SYMBOLIC_LANGUAGE: 'symbolic_language',
  COLLECTIVE_DECISION: 'collective_decision',

  // Cosmique
  QUANTUM_TUNNELING: 'quantum_tunneling',
  MULTIVERSE_ACCESS: 'multiverse_access'
}

export type UpgradeType = typeof UpgradeType[keyof typeof UpgradeType];

export const EvolutionStage = {
  BIOLOGICAL: 'biological',       // Essaim biologique
  ORGANIZED: 'organized',         // Essaim organisé
  INTELLIGENT: 'intelligent',     // Essaim intelligent
  CONSCIOUS: 'conscious',         // Essaim conscient
  COSMIC: 'cosmic'               // Essaim cosmique
}

export type EvolutionStage = typeof EvolutionStage[keyof typeof EvolutionStage];

export interface Resource {
  type: ResourceType;
  amount: number;
  perSecond: number;
  total: number; // Total généré depuis le début
  unlocked: boolean;
}

export interface Upgrade {
  type: UpgradeType;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  cost: Map<ResourceType, number>;
  effect: string;
  unlocked: boolean;
  stage: EvolutionStage;
}

export interface IdleState {
  resources: Map<ResourceType, Resource>;
  upgrades: Map<UpgradeType, Upgrade>;
  stage: EvolutionStage;
  clickPower: number;
  autoCollectors: number;
  narrativeIndex: number; // Pour la progression narrative
}

export class IdleSystem {
  private state: IdleState;

  constructor() {
    this.state = this.initializeState();
  }

  /**
   * Initialise l'état idle
   */
  private initializeState(): IdleState {
    const resources = new Map<ResourceType, Resource>();

    // Nourriture (toujours débloquée)
    resources.set(ResourceType.FOOD, {
      type: ResourceType.FOOD,
      amount: 0,
      perSecond: 0,
      total: 0,
      unlocked: true
    });

    // Autres ressources (à débloquer)
    resources.set(ResourceType.ENERGY, {
      type: ResourceType.ENERGY,
      amount: 0,
      perSecond: 0,
      total: 0,
      unlocked: false
    });

    resources.set(ResourceType.PHEROMONES, {
      type: ResourceType.PHEROMONES,
      amount: 0,
      perSecond: 0,
      total: 0,
      unlocked: false
    });

    resources.set(ResourceType.DATA, {
      type: ResourceType.DATA,
      amount: 0,
      perSecond: 0,
      total: 0,
      unlocked: false
    });

    resources.set(ResourceType.IDEAS, {
      type: ResourceType.IDEAS,
      amount: 0,
      perSecond: 0,
      total: 0,
      unlocked: false
    });

    resources.set(ResourceType.QUANTUM_ENERGY, {
      type: ResourceType.QUANTUM_ENERGY,
      amount: 0,
      perSecond: 0,
      total: 0,
      unlocked: false
    });

    const upgrades = this.initializeUpgrades();

    return {
      resources,
      upgrades,
      stage: EvolutionStage.BIOLOGICAL,
      clickPower: 1,
      autoCollectors: 0,
      narrativeIndex: 0
    };
  }

  /**
   * Initialise les upgrades
   */
  private initializeUpgrades(): Map<UpgradeType, Upgrade> {
    const upgrades = new Map<UpgradeType, Upgrade>();

    // Upgrades biologiques
    upgrades.set(UpgradeType.CONTACT_RANGE, {
      type: UpgradeType.CONTACT_RANGE,
      name: 'Portée de contact',
      description: 'Augmente la portée de détection entre fourmis',
      level: 0,
      maxLevel: 10,
      cost: new Map([[ResourceType.FOOD, 10]]),
      effect: '+2px de portée par niveau',
      unlocked: true,
      stage: EvolutionStage.BIOLOGICAL
    });

    upgrades.set(UpgradeType.ANT_SPEED, {
      type: UpgradeType.ANT_SPEED,
      name: 'Vitesse des fourmis',
      description: 'Augmente la vitesse de déplacement',
      level: 0,
      maxLevel: 10,
      cost: new Map([[ResourceType.FOOD, 15]]),
      effect: '+10% de vitesse par niveau',
      unlocked: true,
      stage: EvolutionStage.BIOLOGICAL
    });

    upgrades.set(UpgradeType.SWARM_SIZE, {
      type: UpgradeType.SWARM_SIZE,
      name: 'Taille de l\'essaim',
      description: 'Ajoute plus de fourmis',
      level: 0,
      maxLevel: 20,
      cost: new Map([[ResourceType.FOOD, 25]]),
      effect: '+10 fourmis par niveau',
      unlocked: true,
      stage: EvolutionStage.BIOLOGICAL
    });

    // Upgrades organisées
    upgrades.set(UpgradeType.PHEROMONE_STRENGTH, {
      type: UpgradeType.PHEROMONE_STRENGTH,
      name: 'Force des phéromones',
      description: 'Les phéromones durent plus longtemps',
      level: 0,
      maxLevel: 10,
      cost: new Map([[ResourceType.ENERGY, 50]]),
      effect: 'Réduit la dissipation de 10% par niveau',
      unlocked: false,
      stage: EvolutionStage.ORGANIZED
    });

    upgrades.set(UpgradeType.MEMORY_DURATION, {
      type: UpgradeType.MEMORY_DURATION,
      name: 'Durée de mémoire',
      description: 'Les fourmis gardent l\'information plus longtemps',
      level: 0,
      maxLevel: 5,
      cost: new Map([[ResourceType.PHEROMONES, 100]]),
      effect: '+20% de rétention par niveau',
      unlocked: false,
      stage: EvolutionStage.ORGANIZED
    });

    // Upgrades intelligentes
    upgrades.set(UpgradeType.AI_PREDICTION, {
      type: UpgradeType.AI_PREDICTION,
      name: 'Prédiction IA',
      description: 'L\'essaim anticipe les chemins optimaux',
      level: 0,
      maxLevel: 5,
      cost: new Map([[ResourceType.DATA, 500]]),
      effect: '+15% d\'efficacité par niveau',
      unlocked: false,
      stage: EvolutionStage.INTELLIGENT
    });

    upgrades.set(UpgradeType.PATH_OPTIMIZATION, {
      type: UpgradeType.PATH_OPTIMIZATION,
      name: 'Optimisation des chemins',
      description: 'Trouve automatiquement le chemin le plus court',
      level: 0,
      maxLevel: 3,
      cost: new Map([[ResourceType.DATA, 1000]]),
      effect: '+25% de vitesse sur chemin optimisé',
      unlocked: false,
      stage: EvolutionStage.INTELLIGENT
    });

    // Upgrades conscientes
    upgrades.set(UpgradeType.SYMBOLIC_LANGUAGE, {
      type: UpgradeType.SYMBOLIC_LANGUAGE,
      name: 'Langage symbolique',
      description: 'L\'essaim développe un langage',
      level: 0,
      maxLevel: 1,
      cost: new Map([[ResourceType.IDEAS, 10000]]),
      effect: 'Débloque la communication avancée',
      unlocked: false,
      stage: EvolutionStage.CONSCIOUS
    });

    upgrades.set(UpgradeType.COLLECTIVE_DECISION, {
      type: UpgradeType.COLLECTIVE_DECISION,
      name: 'Décisions collectives',
      description: 'L\'essaim prend ses propres décisions',
      level: 0,
      maxLevel: 1,
      cost: new Map([[ResourceType.IDEAS, 50000]]),
      effect: 'L\'essaim devient autonome',
      unlocked: false,
      stage: EvolutionStage.CONSCIOUS
    });

    return upgrades;
  }

  /**
   * Met à jour l'état idle (appelé chaque frame)
   */
  update(deltaTime: number): void {
    // Générer les ressources passives
    for (const resource of this.state.resources.values()) {
      if (resource.unlocked && resource.perSecond > 0) {
        const generated = resource.perSecond * deltaTime;
        resource.amount += generated;
        resource.total += generated;
      }
    }

    // Vérifier les déblocages automatiques
    this.checkUnlocks();
  }

  /**
   * Clic manuel pour générer des ressources
   */
  click(): void {
    const food = this.state.resources.get(ResourceType.FOOD);
    if (food) {
      food.amount += this.state.clickPower;
      food.total += this.state.clickPower;
    }
  }

  /**
   * Achète un upgrade
   */
  buyUpgrade(upgradeType: UpgradeType): boolean {
    const upgrade = this.state.upgrades.get(upgradeType);

    if (!upgrade || !upgrade.unlocked || upgrade.level >= upgrade.maxLevel) {
      return false;
    }

    // Vérifier si on a les ressources
    for (const [resourceType, cost] of upgrade.cost.entries()) {
      const resource = this.state.resources.get(resourceType);
      if (!resource || resource.amount < cost) {
        return false;
      }
    }

    // Déduire les coûts
    for (const [resourceType, cost] of upgrade.cost.entries()) {
      const resource = this.state.resources.get(resourceType);
      if (resource) {
        resource.amount -= cost;
      }
    }

    // Augmenter le niveau
    upgrade.level++;

    // Augmenter le coût pour le prochain niveau (x1.5)
    for (const [resourceType, cost] of upgrade.cost.entries()) {
      upgrade.cost.set(resourceType, Math.floor(cost * 1.5));
    }

    // Appliquer l'effet
    this.applyUpgradeEffect(upgradeType);

    return true;
  }

  /**
   * Applique l'effet d'un upgrade
   */
  private applyUpgradeEffect(upgradeType: UpgradeType): void {
    const upgrade = this.state.upgrades.get(upgradeType);
    if (!upgrade) return;

    switch (upgradeType) {
      case UpgradeType.SWARM_SIZE:
        // Augmente aussi la production passive de nourriture
        const food = this.state.resources.get(ResourceType.FOOD);
        if (food) {
          food.perSecond += 0.5;
        }
        break;

      case UpgradeType.ANT_SPEED:
        // Augmente la production de toutes les ressources
        for (const resource of this.state.resources.values()) {
          if (resource.unlocked && resource.perSecond > 0) {
            resource.perSecond *= 1.1;
          }
        }
        break;
    }
  }

  /**
   * Vérifie et débloque automatiquement les contenus
   */
  private checkUnlocks(): void {
    const food = this.state.resources.get(ResourceType.FOOD);

    // Débloquer l'énergie à 100 nourriture
    if (food && food.total >= 100) {
      const energy = this.state.resources.get(ResourceType.ENERGY);
      if (energy && !energy.unlocked) {
        energy.unlocked = true;
        this.state.narrativeIndex = 1;
      }
    }

    // Débloquer les phéromones à 500 nourriture
    if (food && food.total >= 500) {
      const pheromones = this.state.resources.get(ResourceType.PHEROMONES);
      if (pheromones && !pheromones.unlocked) {
        pheromones.unlocked = true;
        this.state.stage = EvolutionStage.ORGANIZED;
        this.unlockUpgradesForStage(EvolutionStage.ORGANIZED);
        this.state.narrativeIndex = 2;
      }
    }

    // Débloquer les données à 2000 nourriture
    if (food && food.total >= 2000) {
      const data = this.state.resources.get(ResourceType.DATA);
      if (data && !data.unlocked) {
        data.unlocked = true;
        this.state.stage = EvolutionStage.INTELLIGENT;
        this.unlockUpgradesForStage(EvolutionStage.INTELLIGENT);
        this.state.narrativeIndex = 3;
      }
    }

    // Débloquer les idées à 10000 nourriture
    if (food && food.total >= 10000) {
      const ideas = this.state.resources.get(ResourceType.IDEAS);
      if (ideas && !ideas.unlocked) {
        ideas.unlocked = true;
        this.state.stage = EvolutionStage.CONSCIOUS;
        this.unlockUpgradesForStage(EvolutionStage.CONSCIOUS);
        this.state.narrativeIndex = 4;
      }
    }
  }

  /**
   * Débloque les upgrades d'un stage
   */
  private unlockUpgradesForStage(stage: EvolutionStage): void {
    for (const upgrade of this.state.upgrades.values()) {
      if (upgrade.stage === stage) {
        upgrade.unlocked = true;
      }
    }
  }

  /**
   * Ajoute des ressources (depuis la simulation)
   */
  addResource(resourceType: ResourceType, amount: number): void {
    const resource = this.state.resources.get(resourceType);
    if (resource && resource.unlocked) {
      resource.amount += amount;
      resource.total += amount;
    }
  }

  /**
   * Obtient l'état idle
   */
  getState(): IdleState {
    return this.state;
  }

  /**
   * Réinitialise le système
   */
  reset(): void {
    this.state = this.initializeState();
  }
}
