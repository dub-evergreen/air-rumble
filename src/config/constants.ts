export const TILE_SIZE = 16;
export const SCALE = 3;
export const SCALED_TILE = TILE_SIZE * SCALE;

export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 320;

export const PLAYER_SPEED = 120;

export const ENCOUNTER_RATE = 0.1; // 10% per grass step

export const MAX_PARTY_SIZE = 6;
export const MAX_MOVES = 4;

export const DIRECTIONS = {
  UP: 'up',
  DOWN: 'down',
  LEFT: 'left',
  RIGHT: 'right',
} as const;

export type Direction = (typeof DIRECTIONS)[keyof typeof DIRECTIONS];
