import { PokemonType, Move } from '../store/gameStore';

export interface MoveDef {
  id: string;
  name: string;
  type: PokemonType;
  category: 'physical' | 'special' | 'status';
  power: number;
  accuracy: number;
  maxPp: number;
}

// Move database
export const MOVES: Record<string, MoveDef> = {
  // Normal
  tackle:      { id: 'tackle',      name: 'Tackle',      type: 'normal',   category: 'physical', power: 40,  accuracy: 100, maxPp: 35 },
  scratch:     { id: 'scratch',     name: 'Scratch',     type: 'normal',   category: 'physical', power: 40,  accuracy: 100, maxPp: 35 },
  pound:       { id: 'pound',       name: 'Pound',       type: 'normal',   category: 'physical', power: 40,  accuracy: 100, maxPp: 35 },
  bite:        { id: 'bite',        name: 'Bite',        type: 'dark',     category: 'physical', power: 60,  accuracy: 100, maxPp: 25 },
  headbutt:    { id: 'headbutt',    name: 'Headbutt',    type: 'normal',   category: 'physical', power: 70,  accuracy: 100, maxPp: 15 },
  slam:        { id: 'slam',        name: 'Slam',        type: 'normal',   category: 'physical', power: 80,  accuracy: 75,  maxPp: 20 },

  // Fire
  ember:       { id: 'ember',       name: 'Ember',       type: 'fire',     category: 'special',  power: 40,  accuracy: 100, maxPp: 25 },
  flamethrower:{ id: 'flamethrower',name: 'Flamethrower',type: 'fire',     category: 'special',  power: 90,  accuracy: 100, maxPp: 15 },

  // Water
  waterGun:    { id: 'waterGun',    name: 'Water Gun',   type: 'water',    category: 'special',  power: 40,  accuracy: 100, maxPp: 25 },
  bubble:      { id: 'bubble',      name: 'Bubble',      type: 'water',    category: 'special',  power: 40,  accuracy: 100, maxPp: 30 },
  aquaJet:     { id: 'aquaJet',     name: 'Aqua Jet',    type: 'water',    category: 'physical', power: 40,  accuracy: 100, maxPp: 20 },

  // Grass
  vineWhip:    { id: 'vineWhip',    name: 'Vine Whip',   type: 'grass',    category: 'physical', power: 45,  accuracy: 100, maxPp: 25 },
  razorLeaf:   { id: 'razorLeaf',   name: 'Razor Leaf',  type: 'grass',    category: 'physical', power: 55,  accuracy: 95,  maxPp: 25 },
  absorb:      { id: 'absorb',      name: 'Absorb',      type: 'grass',    category: 'special',  power: 20,  accuracy: 100, maxPp: 25 },

  // Electric
  thunderShock:{ id: 'thunderShock',name: 'ThunderShock', type: 'electric', category: 'special',  power: 40,  accuracy: 100, maxPp: 30 },
  spark:       { id: 'spark',       name: 'Spark',       type: 'electric', category: 'physical', power: 65,  accuracy: 100, maxPp: 20 },

  // Flying
  gust:        { id: 'gust',        name: 'Gust',        type: 'flying',   category: 'special',  power: 40,  accuracy: 100, maxPp: 35 },
  peck:        { id: 'peck',        name: 'Peck',        type: 'flying',   category: 'physical', power: 35,  accuracy: 100, maxPp: 35 },
  wingAttack:  { id: 'wingAttack',  name: 'Wing Attack', type: 'flying',   category: 'physical', power: 60,  accuracy: 100, maxPp: 35 },

  // Bug
  bugBite:     { id: 'bugBite',     name: 'Bug Bite',    type: 'bug',      category: 'physical', power: 60,  accuracy: 100, maxPp: 20 },
  stringShot:  { id: 'stringShot',  name: 'String Shot',type: 'bug',      category: 'status',   power: 0,   accuracy: 95,  maxPp: 40 },

  // Poison
  poisonSting: { id: 'poisonSting', name: 'Poison Sting',type: 'poison',   category: 'physical', power: 15,  accuracy: 100, maxPp: 35 },
  acid:        { id: 'acid',        name: 'Acid',        type: 'poison',   category: 'special',  power: 40,  accuracy: 100, maxPp: 30 },

  // Rock
  rockThrow:   { id: 'rockThrow',   name: 'Rock Throw',  type: 'rock',     category: 'physical', power: 50,  accuracy: 90,  maxPp: 15 },

  // Ground
  mudSlap:     { id: 'mudSlap',     name: 'Mud-Slap',    type: 'ground',   category: 'special',  power: 20,  accuracy: 100, maxPp: 10 },

  // Fighting
  karateChop:  { id: 'karateChop',  name: 'Karate Chop', type: 'fighting', category: 'physical', power: 50,  accuracy: 100, maxPp: 25 },
};

/**
 * Create a Move instance from a MoveDef (with full PP).
 */
export function createMove(moveId: string): Move {
  const def = MOVES[moveId];
  if (!def) throw new Error(`Move not found: ${moveId}`);
  return {
    id: def.id,
    name: def.name,
    type: def.type,
    category: def.category,
    power: def.power,
    accuracy: def.accuracy,
    pp: def.maxPp,
    maxPp: def.maxPp,
  };
}
