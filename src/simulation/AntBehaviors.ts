/**
 * Comportements et machine à états des fourmis
 */

import type { Ant, FoodSource, Nest, Obstacle, Vector2D } from './types';
import { AntState, KnowledgeLevel, SIMULATION_CONSTANTS, CANVAS_CONFIG } from './types';
import * as math from './math';
import { getRng } from './rng';

/**
 * Met à jour le comportement d'une fourmi en fonction de son état
 */
export function updateAntBehavior(
  ant: Ant,
  foodSources: FoodSource[],
  nest: Nest,
  obstacles: Obstacle[],
  deltaTime: number
): void {
  switch (ant.state) {
    case AntState.EXPLORE:
      exploreBehavior(ant, foodSources, deltaTime);
      break;
    case AntState.DETECTED_SOURCE:
      detectedSourceBehavior(ant);
      break;
    case AntState.CARRY_TO_NEST:
      carryToNestBehavior(ant, nest, deltaTime);
      break;
    case AntState.RETURN_TO_SOURCE:
      returnToSourceBehavior(ant, deltaTime);
      break;
  }

  // Appliquer le mouvement
  moveAnt(ant, deltaTime);

  // Gérer les collisions avec les murs
  handleWallCollisions(ant);

  // Gérer les collisions avec les obstacles
  handleObstacleCollisions(ant, obstacles);
}

/**
 * Comportement EXPLORE : marche aléatoire
 */
function exploreBehavior(ant: Ant, foodSources: FoodSource[], _deltaTime: number): void {
  const random = getRng();

  // Random walk avec légère persistance directionnelle
  if (random() < SIMULATION_CONSTANTS.DIRECTION_CHANGE_RATE) {
    ant.heading += (random() - 0.5) * Math.PI * 0.5; // ±45°
  }

  // Mettre à jour la vélocité
  ant.velocity = math.vectorFromAngle(ant.heading, ant.speed);

  // Vérifier si une source est détectée
  for (const source of foodSources) {
    if (source.capacity <= 0) continue;

    const dist = math.distance(ant.position, source.position);
    if (dist <= source.radius) {
      // Source détectée !
      ant.state = AntState.DETECTED_SOURCE;
      ant.targetSource = source;

      // Ajouter à la liste des sources connues si pas déjà dedans
      if (!ant.knownSources.find(s => s.id === source.id)) {
        ant.knownSources.push(source);
      }

      break;
    }
  }
}

/**
 * Comportement DETECTED_SOURCE : ramasser nourriture
 */
function detectedSourceBehavior(ant: Ant): void {
  if (!ant.targetSource || ant.targetSource.capacity <= 0) {
    ant.state = AntState.EXPLORE;
    ant.targetSource = null;
    return;
  }

  // Ramasser nourriture
  ant.load = 1;
  ant.targetSource.capacity--;
  ant.targetSource.collectedCount++;

  // Mettre à jour le niveau de connaissance
  if (ant.knowledgeLevel === KnowledgeLevel.NONE) {
    ant.knowledgeLevel = KnowledgeLevel.INFORMED;
  }

  // Transition vers CARRY_TO_NEST
  ant.state = AntState.CARRY_TO_NEST;
}

/**
 * Comportement CARRY_TO_NEST : naviguer vers le nid
 */
function carryToNestBehavior(ant: Ant, nest: Nest, _deltaTime: number): void {
  // Naviguer vers le nid (steering)
  const desired = math.subtract(nest.position, ant.position);
  const distance = math.magnitude(desired);

  if (distance < nest.radius) {
    // Arrivé au nid !
    ant.load = 0;
    ant.deliveryCount++;

    // Devenir expérimenté
    ant.knowledgeLevel = KnowledgeLevel.EXPERIENCED;

    // Retourner à la source
    if (ant.targetSource && ant.targetSource.capacity > 0) {
      ant.state = AntState.RETURN_TO_SOURCE;
    } else {
      ant.state = AntState.EXPLORE;
      ant.targetSource = null;
    }
  } else {
    // Continuer vers le nid
    const normalized = math.normalize(desired);
    ant.velocity = math.multiply(normalized, ant.speed);
    ant.heading = math.angleBetween(ant.position, nest.position);
  }
}

/**
 * Comportement RETURN_TO_SOURCE : retourner à la source
 */
function returnToSourceBehavior(ant: Ant, _deltaTime: number): void {
  if (!ant.targetSource) {
    ant.state = AntState.EXPLORE;
    return;
  }

  if (ant.targetSource.capacity <= 0) {
    // Source épuisée, chercher une autre ou explorer
    ant.targetSource = null;
    if (ant.knownSources.length > 1) {
      // Essayer une autre source connue
      ant.targetSource = ant.knownSources.find(s => s.capacity > 0) || null;
    }

    if (!ant.targetSource) {
      ant.state = AntState.EXPLORE;
      return;
    }
  }

  // Naviguer vers la source
  const desired = math.subtract(ant.targetSource.position, ant.position);
  const distance = math.magnitude(desired);

  if (distance < ant.targetSource.radius) {
    // Arrivé à la source !
    ant.state = AntState.DETECTED_SOURCE;
  } else {
    // Continuer vers la source
    const normalized = math.normalize(desired);
    ant.velocity = math.multiply(normalized, ant.speed);
    ant.heading = math.angleBetween(ant.position, ant.targetSource.position);
  }
}

/**
 * Déplace une fourmi selon sa vélocité
 */
function moveAnt(ant: Ant, deltaTime: number): void {
  ant.position.x += ant.velocity.x * deltaTime;
  ant.position.y += ant.velocity.y * deltaTime;
}

/**
 * Gère les collisions avec les murs du canvas
 */
function handleWallCollisions(ant: Ant): void {
  const radius = SIMULATION_CONSTANTS.ANT_RADIUS;
  let bounced = false;

  // Mur gauche
  if (ant.position.x < radius) {
    ant.position.x = radius;
    ant.velocity.x *= -SIMULATION_CONSTANTS.WALL_BOUNCE_FRICTION;
    bounced = true;
  }

  // Mur droit
  if (ant.position.x > CANVAS_CONFIG.WIDTH - radius) {
    ant.position.x = CANVAS_CONFIG.WIDTH - radius;
    ant.velocity.x *= -SIMULATION_CONSTANTS.WALL_BOUNCE_FRICTION;
    bounced = true;
  }

  // Mur haut
  if (ant.position.y < radius) {
    ant.position.y = radius;
    ant.velocity.y *= -SIMULATION_CONSTANTS.WALL_BOUNCE_FRICTION;
    bounced = true;
  }

  // Mur bas
  if (ant.position.y > CANVAS_CONFIG.HEIGHT - radius) {
    ant.position.y = CANVAS_CONFIG.HEIGHT - radius;
    ant.velocity.y *= -SIMULATION_CONSTANTS.WALL_BOUNCE_FRICTION;
    bounced = true;
  }

  // Mettre à jour la direction après rebond
  if (bounced) {
    ant.heading = Math.atan2(ant.velocity.y, ant.velocity.x);
  }
}

/**
 * Gère les collisions avec les obstacles
 */
function handleObstacleCollisions(ant: Ant, obstacles: Obstacle[]): void {
  const antRadius = SIMULATION_CONSTANTS.ANT_RADIUS;
  const detectionDistance = 20; // Distance de détection anticipée

  for (const obstacle of obstacles) {
    const dist = math.distance(ant.position, obstacle.position);
    const minDistance = obstacle.radius + antRadius;

    if (dist < minDistance + detectionDistance) {
      // Obstacle détecté : contournement nécessaire

      if (dist < minDistance) {
        // Collision directe : repositionner la fourmi en dehors
        const angle = math.angleBetween(obstacle.position, ant.position);
        ant.position.x = obstacle.position.x + Math.cos(angle) * minDistance;
        ant.position.y = obstacle.position.y + Math.sin(angle) * minDistance;
      }

      // Calculer la direction vers l'obstacle
      const toObstacle = math.subtract(obstacle.position, ant.position);
      const angle = Math.atan2(toObstacle.y, toObstacle.x);

      // Déterminer le meilleur angle de contournement (±90°)
      const random = getRng();
      const turnDirection = random() < 0.5 ? 1 : -1; // Gauche ou droite aléatoire

      // Si la fourmi a une cible (nid ou source), choisir le côté optimal
      let avoidanceAngle = angle + (Math.PI / 2) * turnDirection;

      if (ant.state === AntState.CARRY_TO_NEST || ant.state === AntState.RETURN_TO_SOURCE) {
        // Fourmi avec mission : choisir le côté qui nous rapproche de la cible
        const targetPos = ant.state === AntState.CARRY_TO_NEST
          ? { x: CANVAS_CONFIG.WIDTH / 2, y: CANVAS_CONFIG.HEIGHT / 2 } // Position approximative du nid
          : (ant.targetSource?.position || ant.position);

        const leftAngle = angle + Math.PI / 2;
        const rightAngle = angle - Math.PI / 2;

        const leftPos = {
          x: ant.position.x + Math.cos(leftAngle) * 20,
          y: ant.position.y + Math.sin(leftAngle) * 20
        };
        const rightPos = {
          x: ant.position.x + Math.cos(rightAngle) * 20,
          y: ant.position.y + Math.sin(rightAngle) * 20
        };

        const leftDist = math.distance(leftPos, targetPos);
        const rightDist = math.distance(rightPos, targetPos);

        avoidanceAngle = leftDist < rightDist ? leftAngle : rightAngle;
      }

      // Appliquer la direction de contournement
      ant.heading = avoidanceAngle;
      ant.velocity = math.vectorFromAngle(ant.heading, ant.speed);
    }
  }
}

/**
 * Crée une nouvelle fourmi
 */
export function createAnt(
  id: number,
  nest: Nest,
  baseSpeed: number
): Ant {
  const random = getRng();
  const angle = random() * Math.PI * 2;
  const distance = random() * nest.radius;

  return {
    id,
    position: {
      x: nest.position.x + Math.cos(angle) * distance,
      y: nest.position.y + Math.sin(angle) * distance
    },
    velocity: { x: 0, y: 0 },
    heading: random() * Math.PI * 2,
    state: AntState.EXPLORE,
    knowledgeLevel: KnowledgeLevel.NONE,
    knownSources: [],
    targetSource: null,
    load: 0,
    deliveryCount: 0,
    speed: baseSpeed
  };
}

/**
 * Crée une source de nourriture
 */
export function createFoodSource(
  id: number,
  position: Vector2D,
  radius: number,
  capacity: number,
  color: string
): FoodSource {
  return {
    id,
    position,
    radius,
    capacity,
    initialCapacity: capacity,
    color,
    collectedCount: 0
  };
}

/**
 * Crée un obstacle
 */
export function createObstacle(
  id: number,
  position: Vector2D,
  radius: number
): Obstacle {
  return {
    id,
    position,
    radius
  };
}
