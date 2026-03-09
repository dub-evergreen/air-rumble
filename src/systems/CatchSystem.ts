import { Pokemon } from '../store/gameStore';

export interface CatchAttemptResult {
  success: boolean;
  shakes: number; // 0-3 shakes before outcome
}

// Base catch rates per species (higher = easier to catch, max 255)
const SPECIES_CATCH_RATES: Record<string, number> = {
  'pkmn-flitwig': 200,
  'pkmn-thornlet': 150,
  'pkmn-gustling': 180,
  'pkmn-nibbat': 160,
  'pkmn-shroomkin': 140,
  'pkmn-zappik': 120,
  'pkmn-pebblor': 130,
  'pkmn-aquaphin': 100,
  'pkmn-pyruff': 100,
  'pkmn-scrapup': 110,
  'pkmn-duskpaw': 90,
  'pkmn-glacipede': 120,
};

export type BallType = 'pokeball' | 'greatball' | 'ultraball';

const BALL_MULTIPLIERS: Record<BallType, number> = {
  pokeball: 1,
  greatball: 1.5,
  ultraball: 2,
};

/**
 * Calculate catch attempt result.
 * Formula based on classic Pokemon catch mechanics:
 *   catchValue = (3*maxHP - 2*currentHP) * catchRate * ballBonus / (3*maxHP)
 *   shakeCheck = 65536 / (255 / catchValue)^0.1875
 *
 * Simplified: we compute a catch probability and roll shakes independently.
 */
export function attemptCatch(
  target: Pokemon,
  ballType: BallType = 'pokeball'
): CatchAttemptResult {
  const maxHp = target.stats.maxHp;
  const currentHp = target.stats.hp;
  const speciesRate = SPECIES_CATCH_RATES[target.spriteKey] ?? 100;
  const ballBonus = BALL_MULTIPLIERS[ballType];

  // Core catch value (0 to ~255)
  const catchValue = ((3 * maxHp - 2 * currentHp) * speciesRate * ballBonus) / (3 * maxHp);

  // Convert to probability (0.0 - 1.0)
  // At catchValue=255, probability ~ 1.0
  const probability = Math.min(1, catchValue / 255);

  // Each shake has the same probability of passing
  // Need 4 successful shake checks to catch
  const shakeProb = Math.pow(probability, 0.25);

  let shakes = 0;
  for (let i = 0; i < 4; i++) {
    if (Math.random() < shakeProb) {
      shakes++;
    } else {
      break;
    }
  }

  // Cap displayed shakes at 3 (the 4th is the "click" = success)
  return {
    success: shakes >= 4,
    shakes: Math.min(shakes, 3),
  };
}
