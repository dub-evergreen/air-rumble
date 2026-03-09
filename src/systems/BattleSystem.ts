import { Pokemon, Move, PokemonType } from '../store/gameStore';
import { getCombinedEffectiveness } from '../pokemon/TypeChart';

export interface BattleAction {
  type: 'move' | 'run';
  moveIndex?: number;
}

export interface TurnResult {
  attacker: 'player' | 'enemy';
  moveName: string;
  damage: number;
  effectiveness: number; // 0, 0.5, 1, 2, 4
  missed: boolean;
  targetFainted: boolean;
}

export interface BattleState {
  playerPokemon: Pokemon;
  enemyPokemon: Pokemon;
  isOver: boolean;
  result: 'win' | 'lose' | 'run' | null;
  turnLog: TurnResult[];
}

/**
 * Calculate damage for a move.
 * Uses the standard Pokemon damage formula.
 */
export function calculateDamage(
  attacker: Pokemon,
  defender: Pokemon,
  move: Move
): { damage: number; effectiveness: number } {
  if (move.power === 0) {
    return { damage: 0, effectiveness: 1 };
  }

  const level = attacker.level;

  // Use attack/defense or spAttack/spDefense based on move category
  const atk = move.category === 'physical' ? attacker.stats.attack : attacker.stats.spAttack;
  const def = move.category === 'physical' ? defender.stats.defense : defender.stats.spDefense;

  // STAB (Same Type Attack Bonus)
  const stab = attacker.types.includes(move.type) ? 1.5 : 1;

  // Type effectiveness
  const effectiveness = getCombinedEffectiveness(move.type, defender.types);

  // Random factor (0.85 - 1.0)
  const random = 0.85 + Math.random() * 0.15;

  // Damage formula
  const baseDamage = ((2 * level / 5 + 2) * move.power * (atk / def)) / 50 + 2;
  const damage = Math.max(1, Math.floor(baseDamage * stab * effectiveness * random));

  return { damage, effectiveness };
}

/**
 * Check if a move hits based on accuracy.
 */
export function doesMoveHit(move: Move): boolean {
  return Math.random() * 100 < move.accuracy;
}

/**
 * Execute a full turn of battle.
 * Returns results for both attacks (player and enemy).
 */
export function executeTurn(
  state: BattleState,
  playerAction: BattleAction
): TurnResult[] {
  const results: TurnResult[] = [];

  if (playerAction.type === 'run') {
    // Run attempt: 50% + speed advantage
    const runChance = 0.5 + (state.playerPokemon.stats.speed - state.enemyPokemon.stats.speed) / 200;
    if (Math.random() < Math.max(0.2, Math.min(0.95, runChance))) {
      state.isOver = true;
      state.result = 'run';
      return [];
    }
    // Failed to run - enemy gets a free attack
    const enemyResult = executeAttack(state.enemyPokemon, state.playerPokemon, 'enemy');
    if (enemyResult) {
      results.push(enemyResult);
      if (state.playerPokemon.stats.hp <= 0) {
        state.isOver = true;
        state.result = 'lose';
      }
    }
    return results;
  }

  // Move action
  const playerMove = state.playerPokemon.moves[playerAction.moveIndex ?? 0];
  const enemyMove = pickEnemyMove(state.enemyPokemon);

  // Determine turn order by speed
  const playerFirst = state.playerPokemon.stats.speed >= state.enemyPokemon.stats.speed;

  const first = playerFirst
    ? { attacker: state.playerPokemon, defender: state.enemyPokemon, move: playerMove, side: 'player' as const }
    : { attacker: state.enemyPokemon, defender: state.playerPokemon, move: enemyMove, side: 'enemy' as const };

  const second = playerFirst
    ? { attacker: state.enemyPokemon, defender: state.playerPokemon, move: enemyMove, side: 'enemy' as const }
    : { attacker: state.playerPokemon, defender: state.enemyPokemon, move: playerMove, side: 'player' as const };

  // First attack
  const result1 = executeAttack(first.attacker, first.defender, first.side, first.move);
  if (result1) {
    results.push(result1);
    // Deduct PP
    const moveRef = first.attacker.moves.find(m => m.id === first.move.id);
    if (moveRef && moveRef.pp > 0) moveRef.pp--;
  }

  // Check if defender fainted
  if (first.defender.stats.hp <= 0) {
    first.defender.stats.hp = 0;
    state.isOver = true;
    state.result = first.side === 'player' ? 'win' : 'lose';
    return results;
  }

  // Second attack
  const result2 = executeAttack(second.attacker, second.defender, second.side, second.move);
  if (result2) {
    results.push(result2);
    const moveRef = second.attacker.moves.find(m => m.id === second.move.id);
    if (moveRef && moveRef.pp > 0) moveRef.pp--;
  }

  // Check if defender fainted
  if (second.defender.stats.hp <= 0) {
    second.defender.stats.hp = 0;
    state.isOver = true;
    state.result = second.side === 'player' ? 'win' : 'lose';
  }

  return results;
}

function executeAttack(
  attacker: Pokemon,
  defender: Pokemon,
  side: 'player' | 'enemy',
  move?: Move
): TurnResult | null {
  if (!move) return null;

  // Accuracy check
  if (!doesMoveHit(move)) {
    return {
      attacker: side,
      moveName: move.name,
      damage: 0,
      effectiveness: 1,
      missed: true,
      targetFainted: false,
    };
  }

  // Status moves don't deal damage (simplified for now)
  if (move.category === 'status') {
    return {
      attacker: side,
      moveName: move.name,
      damage: 0,
      effectiveness: 1,
      missed: false,
      targetFainted: false,
    };
  }

  const { damage, effectiveness } = calculateDamage(attacker, defender, move);
  defender.stats.hp = Math.max(0, defender.stats.hp - damage);

  return {
    attacker: side,
    moveName: move.name,
    damage,
    effectiveness,
    missed: false,
    targetFainted: defender.stats.hp <= 0,
  };
}

/**
 * Pick a random move for the enemy Pokemon to use.
 * Prefers moves with higher power, but with some randomness.
 */
function pickEnemyMove(pokemon: Pokemon): Move {
  const usable = pokemon.moves.filter(m => m.pp > 0);
  if (usable.length === 0) {
    // Struggle equivalent - use first move regardless
    return pokemon.moves[0];
  }
  // Simple AI: weighted toward higher power moves
  const idx = Math.floor(Math.random() * usable.length);
  return usable[idx];
}

/**
 * Create a new battle state.
 */
export function createBattleState(playerPokemon: Pokemon, enemyPokemon: Pokemon): BattleState {
  return {
    playerPokemon,
    enemyPokemon,
    isOver: false,
    result: null,
    turnLog: [],
  };
}
