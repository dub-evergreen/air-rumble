import { SpeciesDef } from './PokemonModel';

// ---- Species Definitions ----

export const SPECIES: Record<string, SpeciesDef> = {
  pyruff: {
    speciesId: 'pyruff',
    name: 'Pyruff',
    types: ['fire'],
    baseStats: { hp: 45, attack: 60, defense: 40, spAttack: 70, spDefense: 50, speed: 65 },
    learnset: [[1, 'scratch'], [1, 'ember'], [7, 'bite'], [12, 'flamethrower']],
    spriteKey: 'pkmn-pyruff',
  },
  aquaphin: {
    speciesId: 'aquaphin',
    name: 'Aquaphin',
    types: ['water'],
    baseStats: { hp: 50, attack: 45, defense: 55, spAttack: 65, spDefense: 60, speed: 55 },
    learnset: [[1, 'tackle'], [1, 'bubble'], [6, 'waterGun'], [11, 'aquaJet']],
    spriteKey: 'pkmn-aquaphin',
  },
  thornlet: {
    speciesId: 'thornlet',
    name: 'Thornlet',
    types: ['grass'],
    baseStats: { hp: 55, attack: 50, defense: 60, spAttack: 60, spDefense: 55, speed: 45 },
    learnset: [[1, 'tackle'], [1, 'absorb'], [6, 'vineWhip'], [10, 'razorLeaf']],
    spriteKey: 'pkmn-thornlet',
  },
  zappik: {
    speciesId: 'zappik',
    name: 'Zappik',
    types: ['electric'],
    baseStats: { hp: 40, attack: 35, defense: 35, spAttack: 65, spDefense: 45, speed: 80 },
    learnset: [[1, 'tackle'], [1, 'thunderShock'], [8, 'spark']],
    spriteKey: 'pkmn-zappik',
  },
  flitwig: {
    speciesId: 'flitwig',
    name: 'Flitwig',
    types: ['bug', 'flying'],
    baseStats: { hp: 40, attack: 45, defense: 35, spAttack: 35, spDefense: 35, speed: 55 },
    learnset: [[1, 'tackle'], [1, 'stringShot'], [5, 'bugBite'], [9, 'gust']],
    spriteKey: 'pkmn-flitwig',
  },
  pebblor: {
    speciesId: 'pebblor',
    name: 'Pebblor',
    types: ['rock', 'ground'],
    baseStats: { hp: 55, attack: 65, defense: 70, spAttack: 30, spDefense: 40, speed: 25 },
    learnset: [[1, 'tackle'], [1, 'mudSlap'], [6, 'rockThrow'], [10, 'headbutt']],
    spriteKey: 'pkmn-pebblor',
  },
  nibbat: {
    speciesId: 'nibbat',
    name: 'Nibbat',
    types: ['poison', 'flying'],
    baseStats: { hp: 45, attack: 50, defense: 40, spAttack: 40, spDefense: 40, speed: 60 },
    learnset: [[1, 'poisonSting'], [1, 'gust'], [7, 'bite'], [11, 'wingAttack']],
    spriteKey: 'pkmn-nibbat',
  },
  shroomkin: {
    speciesId: 'shroomkin',
    name: 'Shroomkin',
    types: ['grass', 'poison'],
    baseStats: { hp: 50, attack: 40, defense: 50, spAttack: 55, spDefense: 50, speed: 35 },
    learnset: [[1, 'absorb'], [1, 'poisonSting'], [6, 'acid'], [10, 'vineWhip']],
    spriteKey: 'pkmn-shroomkin',
  },
  gustling: {
    speciesId: 'gustling',
    name: 'Gustling',
    types: ['flying', 'normal'],
    baseStats: { hp: 45, attack: 55, defense: 40, spAttack: 40, spDefense: 40, speed: 65 },
    learnset: [[1, 'tackle'], [1, 'peck'], [6, 'gust'], [10, 'wingAttack']],
    spriteKey: 'pkmn-gustling',
  },
  scrapup: {
    speciesId: 'scrapup',
    name: 'Scrapup',
    types: ['fighting'],
    baseStats: { hp: 50, attack: 70, defense: 45, spAttack: 35, spDefense: 40, speed: 55 },
    learnset: [[1, 'tackle'], [1, 'karateChop'], [7, 'headbutt'], [11, 'slam']],
    spriteKey: 'pkmn-scrapup',
  },
  duskpaw: {
    speciesId: 'duskpaw',
    name: 'Duskpaw',
    types: ['dark'],
    baseStats: { hp: 50, attack: 60, defense: 45, spAttack: 50, spDefense: 45, speed: 55 },
    learnset: [[1, 'scratch'], [1, 'bite'], [8, 'headbutt']],
    spriteKey: 'pkmn-duskpaw',
  },
  glacipede: {
    speciesId: 'glacipede',
    name: 'Glacipede',
    types: ['ice', 'bug'],
    baseStats: { hp: 45, attack: 40, defense: 55, spAttack: 55, spDefense: 50, speed: 40 },
    learnset: [[1, 'tackle'], [1, 'bugBite'], [7, 'stringShot']],
    spriteKey: 'pkmn-glacipede',
  },
};

// ---- Encounter Tables ----

export interface EncounterEntry {
  speciesId: string;
  weight: number;
  levelRange: [number, number]; // [min, max]
}

export const ENCOUNTER_TABLES: Record<string, EncounterEntry[]> = {
  'route-1': [
    { speciesId: 'flitwig',   weight: 30, levelRange: [2, 5] },
    { speciesId: 'thornlet',  weight: 20, levelRange: [3, 5] },
    { speciesId: 'gustling',  weight: 20, levelRange: [2, 4] },
    { speciesId: 'nibbat',    weight: 15, levelRange: [3, 5] },
    { speciesId: 'shroomkin', weight: 10, levelRange: [3, 5] },
    { speciesId: 'zappik',    weight: 5,  levelRange: [4, 5] },
  ],
};

/** Starter Pokemon for the player */
export const STARTER_SPECIES_ID = 'pyruff';
export const STARTER_LEVEL = 5;
