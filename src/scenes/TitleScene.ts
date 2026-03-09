import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants';

export class TitleScene extends Phaser.Scene {
  private started = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this.started = false;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Title
    this.add.text(cx, cy - 60, 'AIR RUMBLE', {
      fontSize: '32px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(cx, cy - 30, 'A Pokemon Adventure', {
      fontSize: '12px',
      color: '#aaaaaa',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Prompt
    const prompt = this.add.text(cx, cy + 30, 'Press ENTER or SPACE to start', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Blink effect
    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    // Controls info
    this.add.text(cx, cy + 70, 'Arrow keys or WASD to move', {
      fontSize: '10px',
      color: '#666666',
      fontFamily: 'monospace',
    }).setOrigin(0.5);

    // Input - use safe keyboard access
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-ENTER', () => this.startGame());
      this.input.keyboard.on('keydown-SPACE', () => this.startGame());
    }

    // Also allow click/tap to start
    this.input.on('pointerdown', () => this.startGame());
  }

  private startGame(): void {
    if (this.started) return;
    this.started = true;

    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('OverworldScene', { map: 'starter-town' });
    });
  }
}
