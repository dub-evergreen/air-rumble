import { Pokemon } from '../store/gameStore';
import { ENCOUNTER_TABLES, SPECIES, EncounterEntry } from '../pokemon/WildPokemonDB';
import { createPokemon } from '../pokemon/PokemonModel';
import { randomInt } from '../utils/mathUtils';
import { ENCOUNTER_RATE } from '../config/constants';

/**
 * Roll for a wild encounter on the current map.
 * Returns a Pokemon instance if an encounter triggers, null otherwise.
 */
export function rollEncounter(mapKey: string): Pokemon | null {
  // Check if encounter triggers
  if (Math.random() >= ENCOUNTER_RATE) {
    return null;
  }

  const table = ENCOUNTER_TABLES[mapKey];
  if (!table || table.length === 0) {
    return null;
  }

  // Weighted random selection
  const entry = pickWeightedEntry(table);
  const species = SPECIES[entry.speciesId];
  if (!species) {
    return null;
  }

  const level = randomInt(entry.levelRange[0], entry.levelRange[1]);
  return createPokemon(species, level);
}

function pickWeightedEntry(entries: EncounterEntry[]): EncounterEntry {
  const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry;
  }
  return entries[entries.length - 1];
}
