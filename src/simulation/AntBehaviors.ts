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
      exploreBehavior(ant, foodSources, deltaTime, obstacles);
      break;
    case AntState.DETECTED_SOURCE:
      detectedSourceBehavior(ant);
      break;
    case AntState.CARRY_TO_NEST:
      carryToNestBehavior(ant, nest, deltaTime, obstacles);
      break;
    case AntState.RETURN_TO_SOURCE:
      returnToSourceBehavior(ant, deltaTime, obstacles);
      break;
  }

  // Appliquer le mouvement
  moveAnt(ant, deltaTime);

  // Gérer les collisions avec les murs
  handleWallCollisions(ant);

  // Gérer les collisions avec les obstacles
  handleObstacleCollisions(ant, obstacles);

  // Mettre à jour le système de contournement et la précision
  updateDetourTracking(ant, deltaTime);
}

/**
 * Comportement EXPLORE : marche aléatoire
 */
function exploreBehavior(ant: Ant, foodSources: FoodSource[], _deltaTime: number, obstacles: Obstacle[]): void {
  const random = getRng();

  // Random walk avec légère persistance directionnelle
  if (random() < SIMULATION_CONSTANTS.DIRECTION_CHANGE_RATE) {
    ant.heading += (random() - 0.5) * Math.PI * 0.5; // ±45°
  }

  // Calculer la vélocité de base
  let baseVelocity = math.vectorFromAngle(ant.heading, ant.speed);

  // Appliquer l'évitement d'obstacles même en mode exploration
  const avoidance = calculateAvoidanceVector(ant, obstacles);
  if (math.magnitude(avoidance) > 0.1) {
    // Combiner la direction aléatoire avec l'évitement
    let combined = math.add(baseVelocity, math.multiply(avoidance, ant.speed));
    combined = math.normalize(combined);
    ant.velocity = math.multiply(combined, ant.speed);
    ant.heading = Math.atan2(ant.velocity.y, ant.velocity.x);
  } else {
    // Pas d'obstacle, mouvement normal
    ant.velocity = baseVelocity;
  }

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
function carryToNestBehavior(ant: Ant, nest: Nest, _deltaTime: number, obstacles: Obstacle[]): void {
  // Naviguer vers le nid (steering)
  const desired = math.subtract(nest.position, ant.position);
  const distance = math.magnitude(desired);

  if (distance < nest.radius) {
    // Arrivé au nid !
    ant.load = 0;
    ant.deliveryCount++;

    // Devenir expérimenté
    ant.knowledgeLevel = KnowledgeLevel.EXPERIENCED;

    // Réinitialiser la précision après la livraison
    ant.targetPrecision = 1.0;
    ant.detourDistance = 0;
    ant.isDetouring = false;
    ant.detourStartPos = null;

    // Retourner à la source
    if (ant.targetSource && ant.targetSource.capacity > 0) {
      ant.state = AntState.RETURN_TO_SOURCE;
    } else {
      ant.state = AntState.EXPLORE;
      ant.targetSource = null;
    }
  } else {
    // Calculer le vecteur d'évitement
    const avoidance = calculateAvoidanceVector(ant, obstacles);

    // Combiner direction désirée avec évitement
    const normalized = math.normalize(desired);
    let finalDirection = math.add(normalized, avoidance);
    finalDirection = math.normalize(finalDirection);

    ant.velocity = math.multiply(finalDirection, ant.speed);
    ant.heading = Math.atan2(finalDirection.y, finalDirection.x);
  }
}

/**
 * Comportement RETURN_TO_SOURCE : retourner à la source
 */
function returnToSourceBehavior(ant: Ant, _deltaTime: number, obstacles: Obstacle[]): void {
  const random = getRng();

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

  // Appliquer l'imprécision à la navigation
  // Plus la précision est faible, plus la fourmi a du mal à trouver la source
  const targetPos = { ...ant.targetSource.position };

  // Ajouter une erreur de navigation basée sur l'imprécision
  const errorMagnitude = (1 - ant.targetPrecision) * 50; // Jusqu'à 50 pixels d'erreur
  targetPos.x += (random() - 0.5) * errorMagnitude;
  targetPos.y += (random() - 0.5) * errorMagnitude;

  // Naviguer vers la source (avec erreur)
  const desired = math.subtract(targetPos, ant.position);
  const distance = math.magnitude(desired);

  if (distance < ant.targetSource.radius) {
    // Arrivé à la source !
    ant.state = AntState.DETECTED_SOURCE;
    // Réinitialiser la précision
    ant.targetPrecision = 1.0;
    ant.detourDistance = 0;
    ant.isDetouring = false;
    ant.detourStartPos = null;
  } else {
    // Calculer le vecteur d'évitement
    const avoidance = calculateAvoidanceVector(ant, obstacles);

    // Combiner direction désirée avec évitement
    const normalized = math.normalize(desired);
    let finalDirection = math.add(normalized, avoidance);
    finalDirection = math.normalize(finalDirection);

    ant.velocity = math.multiply(finalDirection, ant.speed);
    ant.heading = Math.atan2(finalDirection.y, finalDirection.x);

    // Si la précision est trop faible, la fourmi peut perdre la source et retourner en exploration
    if (ant.targetPrecision < 0.3 && random() < 0.01) {
      ant.state = AntState.EXPLORE;
      ant.targetSource = null;
    }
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
 * Calcule le vecteur d'évitement pour les obstacles proches
 */
function calculateAvoidanceVector(ant: Ant, obstacles: Obstacle[]): Vector2D {
  const detectionRange = SIMULATION_CONSTANTS.OBSTACLE_DETECTION_RANGE;
  let avoidance: Vector2D = { x: 0, y: 0 };

  for (const obstacle of obstacles) {
    const toObstacle = math.subtract(obstacle.position, ant.position);
    const dist = math.magnitude(toObstacle);
    const threatDistance = obstacle.radius + detectionRange;

    if (dist < threatDistance && dist > 0) {
      // Obstacle détecté dans la zone de menace
      // Calculer un vecteur qui pousse la fourmi loin de l'obstacle
      const awayFromObstacle = math.normalize(math.subtract(ant.position, obstacle.position));

      // La force augmente quand on s'approche de l'obstacle
      const strength = (1 - dist / threatDistance) * SIMULATION_CONSTANTS.AVOIDANCE_FORCE;

      avoidance = math.add(avoidance, math.multiply(awayFromObstacle, strength));

      // Marquer qu'on est en train de contourner
      if (!ant.isDetouring && dist < threatDistance * 0.8) {
        ant.isDetouring = true;
        ant.detourStartPos = { ...ant.position };
      }
    }
  }

  return avoidance;
}

/**
 * Gère les collisions avec les obstacles (dernier recours si évitement échoue)
 */
function handleObstacleCollisions(ant: Ant, obstacles: Obstacle[]): void {
  const antRadius = SIMULATION_CONSTANTS.ANT_RADIUS;

  for (const obstacle of obstacles) {
    const dist = math.distance(ant.position, obstacle.position);
    const minDistance = obstacle.radius + antRadius;

    if (dist < minDistance) {
      // Collision détectée ! (l'évitement a échoué)

      // 1. Repositionner la fourmi en dehors de l'obstacle
      const angle = math.angleBetween(obstacle.position, ant.position);
      ant.position.x = obstacle.position.x + Math.cos(angle) * minDistance;
      ant.position.y = obstacle.position.y + Math.sin(angle) * minDistance;

      // 2. Calculer la normale de collision
      const normal = math.normalize(math.subtract(ant.position, obstacle.position));

      // 3. Réfléchir la vélocité (rebond)
      ant.velocity = math.reflect(ant.velocity, normal);

      // 4. Appliquer friction
      ant.velocity = math.multiply(ant.velocity, SIMULATION_CONSTANTS.OBSTACLE_BOUNCE_FRICTION);

      // 5. Mettre à jour la direction
      ant.heading = Math.atan2(ant.velocity.y, ant.velocity.x);

      // Perte importante de précision lors d'une collision directe
      if (ant.targetSource) {
        ant.targetPrecision = Math.max(
          SIMULATION_CONSTANTS.MIN_PRECISION,
          ant.targetPrecision - 0.3
        );
      }
    }
  }
}

/**
 * Met à jour le système de contournement et la perte de précision
 */
function updateDetourTracking(ant: Ant, deltaTime: number): void {
  // Si la fourmi est en train de contourner
  if (ant.isDetouring && ant.detourStartPos) {
    // Calculer la distance parcourue depuis le début du contournement
    const detourDist = math.distance(ant.detourStartPos, ant.position);
    ant.detourDistance += detourDist * deltaTime * 10; // Facteur pour accumulation

    // Appliquer la perte de précision proportionnelle au détour
    const precisionLoss = ant.detourDistance * SIMULATION_CONSTANTS.DETOUR_LOSS_RATE;
    ant.targetPrecision = Math.max(
      SIMULATION_CONSTANTS.MIN_PRECISION,
      1.0 - precisionLoss
    );
  } else {
    // Récupération progressive de la précision quand pas de contournement
    ant.targetPrecision = Math.min(
      1.0,
      ant.targetPrecision + SIMULATION_CONSTANTS.PRECISION_RECOVERY_RATE * deltaTime
    );

    // Réinitialiser la distance de détour progressivement
    ant.detourDistance = Math.max(0, ant.detourDistance - 20 * deltaTime);

    // Si on a récupéré, réinitialiser le contournement
    if (ant.detourDistance < 1) {
      ant.isDetouring = false;
      ant.detourStartPos = null;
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
    speed: baseSpeed,
    detourDistance: 0,
    targetPrecision: 1.0,
    isDetouring: false,
    detourStartPos: null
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
