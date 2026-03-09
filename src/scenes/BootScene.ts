import Phaser from 'phaser';
import { TILE_SIZE } from '../config/constants';
import {
  generatePlayerSpriteSheetDataURL,
  generateTilesetDataURL,
  generatePokemonSpriteDataURL,
  getAllPokemonSpriteKeys,
} from '../utils/spriteUtils';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Core textures
    this.load.image('tileset', generateTilesetDataURL());
    this.load.spritesheet('player', generatePlayerSpriteSheetDataURL(), {
      frameWidth: TILE_SIZE,
      frameHeight: TILE_SIZE,
    });

    // Pokemon sprites (front + back for each species)
    for (const key of getAllPokemonSpriteKeys()) {
      this.load.image(key + '-front', generatePokemonSpriteDataURL(key, false));
      this.load.image(key + '-back', generatePokemonSpriteDataURL(key, true));
    }
  }

  create(): void {
    this.scene.start('TitleScene');
  }
}
