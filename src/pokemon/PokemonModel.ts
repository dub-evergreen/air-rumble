import { Pokemon, PokemonType, Stats } from '../store/gameStore';
import { createMove } from './MoveModel';
import { uuid } from '../utils/mathUtils';

export interface SpeciesDef {
  speciesId: string;
  name: string;
  types: [PokemonType, PokemonType?];
  baseStats: {
    hp: number;
    attack: number;
    defense: number;
    spAttack: number;
    spDefense: number;
    speed: number;
  };
  /** Moves learned at [level, moveId] */
  learnset: [number, string][];
  spriteKey: string;
}

/**
 * Calculate a stat value from base stat, level, and IV (simplified).
 * HP uses a different formula than other stats.
 */
function calcHP(base: number, level: number): number {
  return Math.floor(((2 * base + 15) * level) / 100) + level + 10;
}

function calcStat(base: number, level: number): number {
  return Math.floor(((2 * base + 15) * level) / 100) + 5;
}

/**
 * Calculate stats for a Pokemon at a given level.
 */
export function calculateStats(species: SpeciesDef, level: number): Stats {
  const maxHp = calcHP(species.baseStats.hp, level);
  return {
    hp: maxHp,
    maxHp,
    attack: calcStat(species.baseStats.attack, level),
    defense: calcStat(species.baseStats.defense, level),
    spAttack: calcStat(species.baseStats.spAttack, level),
    spDefense: calcStat(species.baseStats.spDefense, level),
    speed: calcStat(species.baseStats.speed, level),
  };
}

/**
 * Get the moves a Pokemon would know at a given level
 * (the last 4 moves from its learnset at or below that level).
 */
export function getMovesAtLevel(species: SpeciesDef, level: number): string[] {
  const available = species.learnset
    .filter(([learnLevel]) => learnLevel <= level)
    .map(([, moveId]) => moveId);
  // Take the last 4
  return available.slice(-4);
}

/**
 * XP required to reach a given level (medium-fast growth rate).
 */
export function xpForLevel(level: number): number {
  return Math.floor(level * level * level);
}

/**
 * XP awarded for defeating a Pokemon.
 */
export function xpYield(defeatedLevel: number, baseXpYield: number = 64): number {
  return Math.floor((baseXpYield * defeatedLevel) / 7);
}

/**
 * Create a Pokemon instance from a species definition.
 */
export function createPokemon(species: SpeciesDef, level: number): Pokemon {
  const stats = calculateStats(species, level);
  const moveIds = getMovesAtLevel(species, level);
  return {
    id: uuid(),
    name: species.name,
    isCustom: false,
    level,
    xp: xpForLevel(level),
    types: species.types,
    stats,
    moves: moveIds.map(createMove),
    spriteKey: species.spriteKey,
  };
}
