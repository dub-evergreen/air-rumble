import { TILE_SIZE } from '../config/constants';

/**
 * Generate a simple 4-frame walk cycle sprite sheet as a data URL.
 * Each frame is TILE_SIZE x TILE_SIZE.
 * Layout: 4 columns (walk frames) x 4 rows (down, left, right, up)
 */
export function generatePlayerSpriteSheetDataURL(): string {
  const frameW = TILE_SIZE;
  const frameH = TILE_SIZE;
  const cols = 4;
  const rows = 4;

  const canvas = document.createElement('canvas');
  canvas.width = frameW * cols;
  canvas.height = frameH * rows;
  const ctx = canvas.getContext('2d')!;

  const bodyColor = '#4488ff';
  const headColor = '#ffcc88';
  const eyeColor = '#222';

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * frameW;
      const y = row * frameH;

      // Body
      ctx.fillStyle = bodyColor;
      ctx.fillRect(x + 4, y + 8, 8, 7);

      // Head
      ctx.fillStyle = headColor;
      ctx.fillRect(x + 4, y + 2, 8, 7);

      // Eyes (direction-dependent)
      ctx.fillStyle = eyeColor;
      if (row === 0) {
        ctx.fillRect(x + 5, y + 5, 2, 2);
        ctx.fillRect(x + 9, y + 5, 2, 2);
      } else if (row === 1) {
        ctx.fillRect(x + 4, y + 5, 2, 2);
      } else if (row === 2) {
        ctx.fillRect(x + 10, y + 5, 2, 2);
      }

      // Legs with walk animation
      ctx.fillStyle = '#333';
      const legOffset = col % 2 === 0 ? 0 : 1;
      ctx.fillRect(x + 5 - legOffset, y + 14, 2, 2);
      ctx.fillRect(x + 9 + legOffset, y + 14, 2, 2);
    }
  }

  return canvas.toDataURL();
}

/**
 * Generate a simple tileset texture as a data URL.
 * Tiles: 0=grass, 1=path, 2=water, 3=wall, 4=tall-grass, 5=floor, 6=door, 7=void
 */
export function generateTilesetDataURL(): string {
  const tileCount = 8;
  const canvas = document.createElement('canvas');
  canvas.width = TILE_SIZE * tileCount;
  canvas.height = TILE_SIZE;
  const ctx = canvas.getContext('2d')!;

  const tileColors: [string, string?][] = [
    ['#44aa88', '#33aa77'],
    ['#cc99aa', '#bb8899'],
    ['#4488cc', '#3377bb'],
    ['#666655', '#555544'],
    ['#33aa66', '#229966'],
    ['#aaaa99', '#999988'],
    ['#886644', '#775533'],
    ['#222222', '#111111'],
  ];

  for (let i = 0; i < tileCount; i++) {
    const [primary, secondary] = tileColors[i];
    const x = i * TILE_SIZE;

    ctx.fillStyle = primary;
    ctx.fillRect(x, 0, TILE_SIZE, TILE_SIZE);

    if (secondary) {
      ctx.fillStyle = secondary;
      for (let px = 0; px < TILE_SIZE; px += 4) {
        for (let py = 0; py < TILE_SIZE; py += 4) {
          if ((px + py) % 8 === 0) {
            ctx.fillRect(x + px, py, 2, 2);
          }
        }
      }
    }

    if (i === 4) {
      ctx.fillStyle = '#22dd55';
      for (let blade = 0; blade < 4; blade++) {
        const bx = x + 2 + blade * 3;
        ctx.fillRect(bx, 2, 1, 6);
        ctx.fillRect(bx + 1, 0, 1, 4);
      }
    }
  }

  return canvas.toDataURL();
}

// ---- Pokemon sprite generation ----

const PKMN_SIZE = 48;

interface PkmnSpriteRecipe {
  bodyColor: string;
  accentColor: string;
  eyeColor: string;
  draw: (ctx: CanvasRenderingContext2D, s: number) => void;
}

const PKMN_RECIPES: Record<string, PkmnSpriteRecipe> = {
  'pkmn-pyruff': {
    bodyColor: '#e85030', accentColor: '#f8a040', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*18, s*20, s*18);
      ctx.fillRect(s*12, s*6, s*24, s*16);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*12, s*2, s*6, s*8);
      ctx.fillRect(s*30, s*2, s*6, s*8);
      ctx.fillRect(s*34, s*20, s*8, s*6);
      ctx.fillRect(s*38, s*16, s*6, s*6);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*16, s*12, s*4, s*4);
      ctx.fillRect(s*28, s*12, s*4, s*4);
      ctx.fillRect(s*20, s*18, s*8, s*2);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*36, s*6, s*8);
      ctx.fillRect(s*28, s*36, s*6, s*8);
    },
  },
  'pkmn-aquaphin': {
    bodyColor: '#4488dd', accentColor: '#88ccff', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*12, s*14, s*24, s*20);
      ctx.fillRect(s*10, s*4, s*28, s*14);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*20, s*0, s*8, s*6);
      ctx.fillRect(s*36, s*22, s*8, s*10);
      ctx.fillRect(s*16, s*24, s*16, s*8);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*16, s*8, s*4, s*4);
      ctx.fillRect(s*28, s*8, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*8, s*20, s*6, s*4);
      ctx.fillRect(s*34, s*20, s*6, s*4);
      ctx.fillRect(s*14, s*34, s*8, s*6);
      ctx.fillRect(s*26, s*34, s*8, s*6);
    },
  },
  'pkmn-thornlet': {
    bodyColor: '#44aa55', accentColor: '#88dd66', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*12, s*16, s*24, s*18);
      ctx.fillRect(s*14, s*8, s*20, s*12);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*18, s*2, s*4, s*8);
      ctx.fillRect(s*22, s*0, s*8, s*6);
      ctx.fillRect(s*26, s*4, s*4, s*6);
      ctx.fillRect(s*16, s*22, s*4, s*4);
      ctx.fillRect(s*28, s*26, s*4, s*4);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*16, s*12, s*4, s*4);
      ctx.fillRect(s*28, s*12, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*34, s*6, s*8);
      ctx.fillRect(s*28, s*34, s*6, s*8);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*36, s*24, s*6, s*4);
      ctx.fillRect(s*40, s*20, s*4, s*4);
    },
  },
  'pkmn-zappik': {
    bodyColor: '#eecc22', accentColor: '#ffee88', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*16, s*18, s*16, s*14);
      ctx.fillRect(s*12, s*6, s*24, s*16);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*10, s*2, s*4, s*8);
      ctx.fillRect(s*34, s*2, s*4, s*8);
      ctx.fillRect(s*32, s*22, s*6, s*4);
      ctx.fillRect(s*36, s*18, s*6, s*4);
      ctx.fillRect(s*32, s*14, s*6, s*4);
      ctx.fillStyle = '#ee6644';
      ctx.fillRect(s*12, s*14, s*4, s*4);
      ctx.fillRect(s*32, s*14, s*4, s*4);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*16, s*10, s*4, s*4);
      ctx.fillRect(s*28, s*10, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*16, s*32, s*4, s*8);
      ctx.fillRect(s*28, s*32, s*4, s*8);
    },
  },
  'pkmn-flitwig': {
    bodyColor: '#88bb44', accentColor: '#ccddaa', eyeColor: '#cc2222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*18, s*20, s*12, s*10);
      ctx.fillRect(s*16, s*12, s*16, s*12);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*4, s*10, s*14, s*8);
      ctx.fillRect(s*30, s*10, s*14, s*8);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*18, s*6, s*2, s*8);
      ctx.fillRect(s*28, s*6, s*2, s*8);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*18, s*16, s*4, s*4);
      ctx.fillRect(s*26, s*16, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*20, s*30, s*2, s*6);
      ctx.fillRect(s*26, s*30, s*2, s*6);
    },
  },
  'pkmn-pebblor': {
    bodyColor: '#998866', accentColor: '#bbaa88', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*10, s*12, s*28, s*24);
      ctx.fillRect(s*14, s*4, s*20, s*12);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*16, s*2, s*6, s*6);
      ctx.fillRect(s*26, s*4, s*6, s*4);
      ctx.fillRect(s*12, s*18, s*4, s*4);
      ctx.fillRect(s*32, s*24, s*4, s*4);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*18, s*10, s*4, s*4);
      ctx.fillRect(s*28, s*10, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*12, s*36, s*8, s*6);
      ctx.fillRect(s*28, s*36, s*8, s*6);
    },
  },
  'pkmn-nibbat': {
    bodyColor: '#8855aa', accentColor: '#bb88dd', eyeColor: '#ee3333',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*18, s*16, s*12, s*14);
      ctx.fillRect(s*14, s*8, s*20, s*12);
      ctx.fillRect(s*10, s*0, s*8, s*12);
      ctx.fillRect(s*30, s*0, s*8, s*12);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*12, s*2, s*4, s*6);
      ctx.fillRect(s*32, s*2, s*4, s*6);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*2, s*14, s*16, s*6);
      ctx.fillRect(s*30, s*14, s*16, s*6);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*16, s*12, s*4, s*4);
      ctx.fillRect(s*28, s*12, s*4, s*4);
      ctx.fillStyle = '#fff';
      ctx.fillRect(s*20, s*18, s*2, s*3);
      ctx.fillRect(s*26, s*18, s*2, s*3);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*18, s*30, s*4, s*6);
      ctx.fillRect(s*26, s*30, s*4, s*6);
    },
  },
  'pkmn-shroomkin': {
    bodyColor: '#ddbb88', accentColor: '#cc4444', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*8, s*4, s*32, s*12);
      ctx.fillRect(s*12, s*2, s*24, s*4);
      ctx.fillStyle = '#fff';
      ctx.fillRect(s*14, s*6, s*4, s*4);
      ctx.fillRect(s*26, s*8, s*4, s*4);
      ctx.fillRect(s*34, s*6, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*16, s*14, s*16, s*16);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*18, s*20, s*4, s*4);
      ctx.fillRect(s*26, s*20, s*4, s*4);
      ctx.fillRect(s*14, s*30, s*6, s*6);
      ctx.fillRect(s*28, s*30, s*6, s*6);
    },
  },
  'pkmn-gustling': {
    bodyColor: '#aabb99', accentColor: '#778866', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*16, s*20, s*14);
      ctx.fillRect(s*16, s*8, s*16, s*12);
      ctx.fillStyle = '#ee9933';
      ctx.fillRect(s*12, s*12, s*6, s*4);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*24, s*4, s*4, s*6);
      ctx.fillRect(s*28, s*6, s*4, s*4);
      ctx.fillRect(s*4, s*16, s*12, s*6);
      ctx.fillRect(s*32, s*16, s*12, s*6);
      ctx.fillRect(s*32, s*24, s*8, s*4);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*18, s*12, s*4, s*4);
      ctx.fillStyle = '#ee9933';
      ctx.fillRect(s*18, s*30, s*3, s*8);
      ctx.fillRect(s*27, s*30, s*3, s*8);
    },
  },
  'pkmn-scrapup': {
    bodyColor: '#cc8855', accentColor: '#ffaa77', eyeColor: '#222',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*12, s*14, s*24, s*18);
      ctx.fillRect(s*14, s*4, s*20, s*14);
      ctx.fillStyle = '#dd3333';
      ctx.fillRect(s*14, s*8, s*20, s*4);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*4, s*16, s*10, s*8);
      ctx.fillRect(s*34, s*16, s*10, s*8);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*2, s*20, s*8, s*6);
      ctx.fillRect(s*38, s*20, s*8, s*6);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*18, s*10, s*4, s*3);
      ctx.fillRect(s*26, s*10, s*4, s*3);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*32, s*6, s*8);
      ctx.fillRect(s*28, s*32, s*6, s*8);
    },
  },
  'pkmn-duskpaw': {
    bodyColor: '#444466', accentColor: '#8888aa', eyeColor: '#ee4444',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*16, s*20, s*16);
      ctx.fillRect(s*12, s*6, s*24, s*14);
      ctx.fillRect(s*10, s*0, s*6, s*10);
      ctx.fillRect(s*32, s*0, s*6, s*10);
      ctx.fillRect(s*34, s*22, s*6, s*4);
      ctx.fillRect(s*38, s*18, s*4, s*6);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*18, s*14, s*12, s*6);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*16, s*10, s*4, s*4);
      ctx.fillRect(s*28, s*10, s*4, s*4);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*14, s*32, s*6, s*6);
      ctx.fillRect(s*28, s*32, s*6, s*6);
    },
  },
  'pkmn-glacipede': {
    bodyColor: '#88ccdd', accentColor: '#cceeee', eyeColor: '#3344aa',
    draw(ctx, s) {
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*8, s*20, s*32, s*10);
      ctx.fillRect(s*12, s*10, s*16, s*14);
      ctx.fillStyle = this.accentColor;
      ctx.fillRect(s*16, s*14, s*4, s*8);
      ctx.fillRect(s*24, s*16, s*4, s*6);
      ctx.fillRect(s*32, s*14, s*4, s*8);
      ctx.fillStyle = this.bodyColor;
      ctx.fillRect(s*14, s*4, s*2, s*8);
      ctx.fillRect(s*24, s*4, s*2, s*8);
      ctx.fillStyle = this.eyeColor;
      ctx.fillRect(s*14, s*14, s*4, s*4);
      ctx.fillRect(s*22, s*14, s*4, s*4);
      ctx.fillStyle = this.bodyColor;
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(s*(10 + i * 6), s*30, s*2, s*6);
      }
    },
  },
};

/**
 * Generate a battle sprite for a Pokemon species as a data URL.
 */
export function generatePokemonSpriteDataURL(spriteKey: string, back: boolean = false): string {
  const canvas = document.createElement('canvas');
  canvas.width = PKMN_SIZE;
  canvas.height = PKMN_SIZE;
  const ctx = canvas.getContext('2d')!;
  const s = PKMN_SIZE / 48;

  const recipe = PKMN_RECIPES[spriteKey];
  if (recipe) {
    if (back) {
      ctx.save();
      ctx.translate(PKMN_SIZE, 0);
      ctx.scale(-1, 1);
      recipe.draw(ctx, s);
      ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(0, 0, PKMN_SIZE, PKMN_SIZE);
    } else {
      recipe.draw(ctx, s);
    }
  } else {
    ctx.fillStyle = '#aa88cc';
    ctx.fillRect(s*12, s*8, s*24, s*28);
    ctx.fillStyle = '#222';
    ctx.fillRect(s*16, s*16, s*4, s*4);
    ctx.fillRect(s*28, s*16, s*4, s*4);
  }

  return canvas.toDataURL();
}

/** All known Pokemon sprite keys */
export function getAllPokemonSpriteKeys(): string[] {
  return Object.keys(PKMN_RECIPES);
}
