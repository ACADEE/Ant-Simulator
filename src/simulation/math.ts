/**
 * Utilitaires mathématiques pour la simulation
 */

import type { Vector2D } from './types';

/**
 * Calcule la distance entre deux points
 */
export function distance(a: Vector2D, b: Vector2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Calcule la distance au carré (plus rapide, évite sqrt)
 */
export function distanceSquared(a: Vector2D, b: Vector2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return dx * dx + dy * dy;
}

/**
 * Calcule l'angle entre deux points (en radians)
 */
export function angleBetween(from: Vector2D, to: Vector2D): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

/**
 * Crée un vecteur à partir d'un angle et d'une magnitude
 */
export function vectorFromAngle(angle: number, magnitude: number = 1): Vector2D {
  return {
    x: Math.cos(angle) * magnitude,
    y: Math.sin(angle) * magnitude
  };
}

/**
 * Addition de vecteurs
 */
export function add(a: Vector2D, b: Vector2D): Vector2D {
  return {
    x: a.x + b.x,
    y: a.y + b.y
  };
}

/**
 * Soustraction de vecteurs
 */
export function subtract(a: Vector2D, b: Vector2D): Vector2D {
  return {
    x: a.x - b.x,
    y: a.y - b.y
  };
}

/**
 * Multiplication d'un vecteur par un scalaire
 */
export function multiply(v: Vector2D, scalar: number): Vector2D {
  return {
    x: v.x * scalar,
    y: v.y * scalar
  };
}

/**
 * Calcule la magnitude (longueur) d'un vecteur
 */
export function magnitude(v: Vector2D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

/**
 * Normalise un vecteur (longueur = 1)
 */
export function normalize(v: Vector2D): Vector2D {
  const mag = magnitude(v);
  if (mag === 0) return { x: 0, y: 0 };
  return {
    x: v.x / mag,
    y: v.y / mag
  };
}

/**
 * Limite la magnitude d'un vecteur
 */
export function limit(v: Vector2D, max: number): Vector2D {
  const mag = magnitude(v);
  if (mag > max) {
    return multiply(normalize(v), max);
  }
  return v;
}

/**
 * Produit scalaire de deux vecteurs
 */
export function dot(a: Vector2D, b: Vector2D): number {
  return a.x * b.x + a.y * b.y;
}

/**
 * Réflexion d'un vecteur par rapport à une normale
 */
export function reflect(v: Vector2D, normal: Vector2D): Vector2D {
  const d = dot(v, normal);
  return subtract(v, multiply(normal, 2 * d));
}

/**
 * Clamp une valeur entre min et max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Interpole linéairement entre deux valeurs
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Vérifie si un point est dans un cercle
 */
export function isPointInCircle(point: Vector2D, center: Vector2D, radius: number): boolean {
  return distanceSquared(point, center) <= radius * radius;
}

/**
 * Vérifie si deux cercles se chevauchent
 */
export function circlesOverlap(
  center1: Vector2D,
  radius1: number,
  center2: Vector2D,
  radius2: number
): boolean {
  const minDistance = radius1 + radius2;
  return distanceSquared(center1, center2) <= minDistance * minDistance;
}

/**
 * Génère un angle aléatoire (0 à 2π)
 */
export function randomAngle(random: () => number): number {
  return random() * Math.PI * 2;
}

/**
 * Génère une position aléatoire dans un rectangle
 */
export function randomPosition(
  random: () => number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number
): Vector2D {
  return {
    x: minX + random() * (maxX - minX),
    y: minY + random() * (maxY - minY)
  };
}

/**
 * Génère une position aléatoire autour d'un point
 */
export function randomPositionAround(
  random: () => number,
  center: Vector2D,
  radius: number
): Vector2D {
  const angle = randomAngle(random);
  const distance = random() * radius;
  return {
    x: center.x + Math.cos(angle) * distance,
    y: center.y + Math.sin(angle) * distance
  };
}

/**
 * Rotation d'un vecteur
 */
export function rotate(v: Vector2D, angle: number): Vector2D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: v.x * cos - v.y * sin,
    y: v.x * sin + v.y * cos
  };
}

/**
 * Calcule l'angle normalisé entre -π et π
 */
export function normalizeAngle(angle: number): number {
  while (angle > Math.PI) angle -= 2 * Math.PI;
  while (angle < -Math.PI) angle += 2 * Math.PI;
  return angle;
}

/**
 * Différence angulaire la plus courte entre deux angles
 */
export function angleDifference(a: number, b: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  return diff;
}
