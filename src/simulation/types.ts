/**
 * Types et interfaces pour la simulation de fourmis
 */

// Position 2D
export interface Vector2D {
  x: number;
  y: number;
}

// États possibles d'une fourmi
export const AntState = {
  EXPLORE: 'EXPLORE',                  // Cherche nourriture (noir)
  DETECTED_SOURCE: 'DETECTED_SOURCE',  // A trouvé source (vert)
  CARRY_TO_NEST: 'CARRY_TO_NEST',      // Porte nourriture (jaune)
  RETURN_TO_SOURCE: 'RETURN_TO_SOURCE' // Retourne chercher (bleu)
} as const;

export type AntState = typeof AntState[keyof typeof AntState];

// Niveau de connaissance d'une fourmi
export const KnowledgeLevel = {
  NONE: 'NONE',               // Aucune info
  INFORMED: 'INFORMED',       // Connaît sources
  EXPERIENCED: 'EXPERIENCED'  // A livré ≥1 fois
} as const;

export type KnowledgeLevel = typeof KnowledgeLevel[keyof typeof KnowledgeLevel];

// Représentation d'une fourmi
export interface Ant {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  heading: number;            // Direction en radians
  state: AntState;
  knowledgeLevel: KnowledgeLevel;
  knownSources: FoodSource[]; // Sources connues
  targetSource: FoodSource | null; // Source cible actuelle
  load: number;               // 0 ou 1 (porte nourriture)
  deliveryCount: number;      // Nombre de livraisons effectuées
  speed: number;              // Vitesse de déplacement
}

// Source de nourriture
export interface FoodSource {
  id: number;
  position: Vector2D;
  radius: number;
  capacity: number;           // Quantité restante
  initialCapacity: number;    // Capacité initiale
  color: string;              // Couleur pour affichage
  collectedCount: number;     // Compteur de collecte
}

// Nid (point de départ/retour)
export interface Nest {
  position: Vector2D;
  radius: number;
}

// Obstacle
export interface Obstacle {
  id: number;
  position: Vector2D;
  radius: number;
}

// Phéromone
export interface Pheromone {
  position: Vector2D;
  intensity: number;      // 0-1, décroît avec le temps
  lastRefresh: number;    // Timestamp de dernière fourmi
}

// Paramètres de simulation
export interface SimulationParams {
  numAnts: number;            // Nombre de fourmis
  speed: number;              // Multiplicateur de vitesse
  contactRadius: number;      // Portée de contact
  adoptionProbability: number; // Probabilité d'adoption info
  sourceRadius: number;       // Rayon des sources
  seed: number;               // Seed pour reproductibilité
}

// Métriques de simulation
export interface SimulationMetrics {
  time: number;               // Temps écoulé (secondes)
  activeAnts: number;         // Nombre total de fourmis
  informedAnts: number;       // Fourmis informées
  experiencedAnts: number;    // Fourmis expérimentées
  totalFoodCollected: number; // Nourriture collectée
  propagationRate: number;    // Taux de propagation (%)
  contactsPerMinute: number;  // Contacts/minute
  foodBySource: Map<number, number>; // Distribution par source
}

// État complet de la simulation
export interface SimulationState {
  ants: Ant[];
  foodSources: FoodSource[];
  nest: Nest;
  obstacles: Obstacle[];
  pheromones: Pheromone[];
  params: SimulationParams;
  metrics: SimulationMetrics;
  isRunning: boolean;
  isPaused: boolean;
  elapsedTime: number;
}

// Données pour les graphiques
export interface GraphDataPoint {
  time: number;
  value?: number;
  [key: string]: number | undefined; // Pour permettre plusieurs séries
}

// Configuration du canvas
export const CANVAS_CONFIG = {
  WIDTH: 1200,
  HEIGHT: 800,
  BACKGROUND_COLOR: '#f8f9fa'
} as const;

// Constantes de simulation
export const SIMULATION_CONSTANTS = {
  BASE_ANT_SPEED: 50,        // pixels/seconde
  ANT_RADIUS: 3,             // pixels
  NEST_RADIUS: 30,           // pixels
  MIN_ANTS: 10,
  MAX_ANTS: 500,
  MIN_SPEED: 0.5,
  MAX_SPEED: 2.0,
  MIN_CONTACT_RADIUS: 5,
  MAX_CONTACT_RADIUS: 30,
  MIN_ADOPTION_PROB: 0,
  MAX_ADOPTION_PROB: 1,
  MIN_SOURCE_RADIUS: 20,
  MAX_SOURCE_RADIUS: 80,
  WALL_BOUNCE_FRICTION: 0.8,
  OBSTACLE_BOUNCE_FRICTION: 0.8,
  DIRECTION_CHANGE_RATE: 0.05, // Pour random walk
  FPS_TARGET: 60,
  METRICS_UPDATE_INTERVAL: 250, // ms
  GRAPH_HISTORY_LENGTH: 500,    // points (125s à 4Hz)
  GRAPH_TIME_WINDOW: 125,       // secondes
  PHEROMONE_RADIUS: 8,          // Rayon d'influence des phéromones
  PHEROMONE_DECAY_RATE: 0.05,   // Vitesse de dissipation (par seconde)
  PHEROMONE_DEPOSIT_INTERVAL: 0.1, // Intervalle de dépôt (secondes)
  PHEROMONE_DETECTION_RADIUS: 15, // Rayon de détection par les fourmis
  PHEROMONE_ADOPTION_PROBABILITY: 0.5 // Probabilité d'adoption via phéromones
} as const;

// Couleurs des états
export const STATE_COLORS = {
  [AntState.EXPLORE]: '#000000',           // Noir
  [AntState.DETECTED_SOURCE]: '#28a745',   // Vert
  [AntState.CARRY_TO_NEST]: '#ffc107',     // Jaune
  [AntState.RETURN_TO_SOURCE]: '#007bff'   // Bleu
} as const;

// Couleurs des sources
export const SOURCE_COLORS = ['#28a745', '#ffc107', '#17a2b8', '#dc3545', '#6f42c1'];

// Couleur du nid
export const NEST_COLOR = '#8B4513'; // Marron

// Couleur des obstacles
export const OBSTACLE_COLOR = '#6c757d'; // Gris
export const OBSTACLE_BORDER_COLOR = '#495057'; // Gris foncé

// Types pour la gamification
export const GameStatus = {
  LOCKED: 'LOCKED',
  UNLOCKED: 'UNLOCKED',
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED'
} as const;

export type GameStatus = typeof GameStatus[keyof typeof GameStatus];

export interface GameChallenge {
  id: number;
  name: string;
  description: string;
  objective: string;
  icon: string;
  status: GameStatus;
  successCriteria?: () => boolean;
}

export interface GameState {
  challenges: GameChallenge[];
  activeChallenge: number | null;
  tempPheromoneEraseZone: { x: number; y: number; radius: number } | null;
  fireZone: { x: number; y: number; radius: number; active: boolean } | null;
}
