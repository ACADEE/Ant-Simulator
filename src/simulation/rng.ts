/**
 * Générateur de nombres aléatoires seedable (Mulberry32)
 * Permet la reproductibilité des simulations
 */

let rng: (() => number) | null = null;

/**
 * Implémentation Mulberry32 - générateur rapide et de bonne qualité
 */
function mulberry32(seed: number): () => number {
  return function(): number {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Initialise le générateur avec un seed
 */
export function initRng(seed: number): void {
  rng = mulberry32(seed);
}

/**
 * Récupère le générateur actuel
 * Utilise Math.random() si non initialisé
 */
export function getRng(): () => number {
  return rng || Math.random;
}

/**
 * Génère un nombre aléatoire entre min et max
 */
export function randomRange(min: number, max: number): number {
  const random = getRng();
  return min + random() * (max - min);
}

/**
 * Génère un entier aléatoire entre min (inclus) et max (exclus)
 */
export function randomInt(min: number, max: number): number {
  const random = getRng();
  return Math.floor(min + random() * (max - min));
}

/**
 * Retourne true avec une probabilité donnée (0-1)
 */
export function randomBool(probability: number = 0.5): boolean {
  const random = getRng();
  return random() < probability;
}

/**
 * Choisit un élément aléatoire dans un tableau
 */
export function randomChoice<T>(array: T[]): T {
  const random = getRng();
  return array[Math.floor(random() * array.length)];
}

/**
 * Mélange un tableau (Fisher-Yates)
 */
export function shuffle<T>(array: T[]): T[] {
  const random = getRng();
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
