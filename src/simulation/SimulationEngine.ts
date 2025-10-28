/**
 * Moteur principal de simulation
 */

import type {
  Ant,
  FoodSource,
  Nest,
  SimulationParams,
  SimulationMetrics,
  SimulationState
} from './types';
import { AntState, KnowledgeLevel, CANVAS_CONFIG, SIMULATION_CONSTANTS, SOURCE_COLORS } from './types';
import { initRng, getRng } from './rng';
import { SpatialGrid } from './SpatialGrid';
import { ContactSystem } from './ContactSystem';
import { updateAntBehavior, createAnt, createFoodSource, createObstacle } from './AntBehaviors';
import * as math from './math';

export class SimulationEngine {
  private state: SimulationState;
  private spatialGrid: SpatialGrid;
  private contactSystem: ContactSystem;
  private frameCount: number = 0;
  private nextObstacleId: number = 0;

  constructor(params: SimulationParams) {
    this.state = this.initializeState(params);
    this.spatialGrid = new SpatialGrid(CANVAS_CONFIG.WIDTH, CANVAS_CONFIG.HEIGHT);
    this.contactSystem = new ContactSystem(params.contactRadius, params.adoptionProbability);
  }

  /**
   * Initialise l'état de la simulation
   */
  private initializeState(params: SimulationParams): SimulationState {
    // Initialiser le générateur aléatoire
    initRng(params.seed);
    const random = getRng();

    // Créer le nid au centre
    const nest: Nest = {
      position: {
        x: CANVAS_CONFIG.WIDTH / 2,
        y: CANVAS_CONFIG.HEIGHT / 2
      },
      radius: SIMULATION_CONSTANTS.NEST_RADIUS
    };

    // Créer les sources de nourriture (2-4 sources)
    const numSources = 2 + Math.floor(random() * 3); // 2 à 4
    const foodSources: FoodSource[] = [];

    for (let i = 0; i < numSources; i++) {
      let position = { x: 0, y: 0 };
      let attempts = 0;
      const maxAttempts = 50;

      // Trouver une position valide (pas trop proche du nid ou des autres sources)
      do {
        position = {
          x: 100 + random() * (CANVAS_CONFIG.WIDTH - 200),
          y: 100 + random() * (CANVAS_CONFIG.HEIGHT - 200)
        };
        attempts++;
      } while (
        (math.distance(position, nest.position) < 150 ||
          foodSources.some(s => math.distance(position, s.position) < params.sourceRadius * 2)) &&
        attempts < maxAttempts
      );

      const source = createFoodSource(
        i,
        position,
        params.sourceRadius,
        100, // Capacité de 100 unités
        SOURCE_COLORS[i % SOURCE_COLORS.length]
      );

      foodSources.push(source);
    }

    // Créer les fourmis
    const ants: Ant[] = [];
    const baseSpeed = SIMULATION_CONSTANTS.BASE_ANT_SPEED * params.speed;

    for (let i = 0; i < params.numAnts; i++) {
      ants.push(createAnt(i, nest, baseSpeed));
    }

    // Initialiser les métriques
    const metrics: SimulationMetrics = {
      time: 0,
      activeAnts: params.numAnts,
      informedAnts: 0,
      experiencedAnts: 0,
      totalFoodCollected: 0,
      propagationRate: 0,
      contactsPerMinute: 0,
      foodBySource: new Map()
    };

    return {
      ants,
      foodSources,
      nest,
      obstacles: [],
      params,
      metrics,
      isRunning: false,
      isPaused: false,
      elapsedTime: 0
    };
  }

  /**
   * Met à jour la simulation d'une frame
   */
  update(deltaTime: number): void {
    if (!this.state.isRunning || this.state.isPaused) return;

    // Limiter deltaTime pour éviter les sauts trop grands
    deltaTime = Math.min(deltaTime, 0.1);

    // Appliquer le multiplicateur de vitesse
    deltaTime *= this.state.params.speed;

    this.state.elapsedTime += deltaTime;
    this.frameCount++;

    // Réinitialiser la grille spatiale
    this.spatialGrid.clear();

    // Insérer toutes les fourmis dans la grille
    for (const ant of this.state.ants) {
      this.spatialGrid.insert(ant);
    }

    // Mettre à jour chaque fourmi
    for (const ant of this.state.ants) {
      updateAntBehavior(
        ant,
        this.state.foodSources,
        this.state.nest,
        this.state.obstacles,
        deltaTime
      );
    }

    // Traiter les contacts sociaux
    this.contactSystem.processContacts(this.state.ants, this.spatialGrid, deltaTime);

    // Mettre à jour les métriques
    this.updateMetrics();
  }

  /**
   * Met à jour les métriques de simulation
   */
  private updateMetrics(): void {
    const metrics = this.state.metrics;

    metrics.time = this.state.elapsedTime;
    metrics.activeAnts = this.state.ants.length;

    // Compter les fourmis informées et expérimentées
    let informed = 0;
    let experienced = 0;

    for (const ant of this.state.ants) {
      if (ant.knowledgeLevel === KnowledgeLevel.INFORMED) {
        informed++;
      } else if (ant.knowledgeLevel === KnowledgeLevel.EXPERIENCED) {
        experienced++;
        informed++; // Les expérimentées sont aussi informées
      }
    }

    metrics.informedAnts = informed;
    metrics.experiencedAnts = experienced;
    metrics.propagationRate = (informed / metrics.activeAnts) * 100;

    // Calculer la nourriture collectée
    let totalCollected = 0;
    metrics.foodBySource.clear();

    for (const source of this.state.foodSources) {
      const collected = source.collectedCount;
      totalCollected += collected;
      metrics.foodBySource.set(source.id, collected);
    }

    metrics.totalFoodCollected = totalCollected;

    // Contacts par minute
    metrics.contactsPerMinute = this.contactSystem.getContactsPerMinute();
  }

  /**
   * Démarre la simulation
   */
  start(): void {
    this.state.isRunning = true;
    this.state.isPaused = false;
  }

  /**
   * Met en pause la simulation
   */
  pause(): void {
    this.state.isPaused = !this.state.isPaused;
  }

  /**
   * Réinitialise la simulation
   */
  reset(newParams?: Partial<SimulationParams>): void {
    const params = newParams
      ? { ...this.state.params, ...newParams }
      : this.state.params;

    // Générer un nouveau seed si non fourni
    if (!newParams?.seed) {
      params.seed = Date.now();
    }

    this.state = this.initializeState(params);
    this.contactSystem.reset();
    this.contactSystem.updateParams(params.contactRadius, params.adoptionProbability);
    this.frameCount = 0;
    this.nextObstacleId = 0;
  }

  /**
   * Met à jour les paramètres de simulation en temps réel
   */
  updateParams(newParams: Partial<SimulationParams>): void {
    const params = { ...this.state.params, ...newParams };
    this.state.params = params;

    // Mettre à jour les paramètres dérivés
    if (newParams.speed !== undefined) {
      const baseSpeed = SIMULATION_CONSTANTS.BASE_ANT_SPEED * params.speed;
      for (const ant of this.state.ants) {
        ant.speed = baseSpeed;
      }
    }

    if (newParams.contactRadius !== undefined || newParams.adoptionProbability !== undefined) {
      this.contactSystem.updateParams(params.contactRadius, params.adoptionProbability);
    }

    if (newParams.sourceRadius !== undefined) {
      for (const source of this.state.foodSources) {
        source.radius = params.sourceRadius;
      }
    }

    if (newParams.numAnts !== undefined) {
      const currentCount = this.state.ants.length;
      const targetCount = params.numAnts;

      if (targetCount > currentCount) {
        // Ajouter des fourmis
        const baseSpeed = SIMULATION_CONSTANTS.BASE_ANT_SPEED * params.speed;
        for (let i = currentCount; i < targetCount; i++) {
          this.state.ants.push(createAnt(i, this.state.nest, baseSpeed));
        }
      } else if (targetCount < currentCount) {
        // Retirer des fourmis
        this.state.ants = this.state.ants.slice(0, targetCount);
      }
    }
  }

  /**
   * Ajoute un obstacle à la simulation
   */
  addObstacle(position: { x: number; y: number }, radius: number): void {
    const obstacle = createObstacle(this.nextObstacleId++, position, radius);
    this.state.obstacles.push(obstacle);
  }

  /**
   * Supprime tous les obstacles
   */
  clearObstacles(): void {
    this.state.obstacles = [];
    this.nextObstacleId = 0;
  }

  /**
   * Déplace une zone de nourriture et réinitialise les connaissances des fourmis
   */
  moveFoodSource(sourceId: number, newX: number, newY: number): void {
    const source = this.state.foodSources.find(s => s.id === sourceId);
    if (!source) return;

    // Mettre à jour la position de la source
    source.position.x = newX;
    source.position.y = newY;

    // Réinitialiser les connaissances des fourmis concernant cette source
    for (const ant of this.state.ants) {
      // Si la fourmi connaît cette source
      const knownSourceIndex = ant.knownSources.findIndex(s => s.id === sourceId);
      if (knownSourceIndex !== -1) {
        // Retirer cette source de la liste des sources connues
        ant.knownSources.splice(knownSourceIndex, 1);

        // Si c'était la source cible, la fourmi perd sa mission
        if (ant.targetSource?.id === sourceId) {
          ant.targetSource = null;

          // Si la fourmi était en train de retourner à cette source ou de porter de la nourriture
          if (ant.state === AntState.RETURN_TO_SOURCE) {
            // La fourmi perd complètement sa localisation et retourne en mode exploration
            ant.state = AntState.EXPLORE;
            ant.targetPrecision = 0.3; // Perte importante de précision
            ant.detourDistance = 100; // Grande distance de détour simulée
          }
          // Si elle porte déjà de la nourriture (CARRY_TO_NEST), on la laisse terminer sa livraison
        }

        // Si la fourmi n'a plus de sources connues, elle redevient non informée
        if (ant.knownSources.length === 0) {
          ant.knowledgeLevel = KnowledgeLevel.NONE;
        }
      }
    }
  }

  /**
   * Retourne l'état actuel de la simulation
   */
  getState(): SimulationState {
    return this.state;
  }

  /**
   * Retourne les métriques actuelles
   */
  getMetrics(): SimulationMetrics {
    return this.state.metrics;
  }

  /**
   * Vérifie si la simulation est en cours
   */
  isRunning(): boolean {
    return this.state.isRunning && !this.state.isPaused;
  }

  /**
   * Vérifie si la simulation est en pause
   */
  isPaused(): boolean {
    return this.state.isPaused;
  }
}
