import Phaser from 'phaser';
import { TILE_SIZE, PLAYER_SPEED, Direction, DIRECTIONS } from '../config/constants';
import { MapManager } from '../maps/MapManager';
import { gameStore } from '../store/gameStore';

export class Player {
  private scene: Phaser.Scene;
  private sprite: Phaser.GameObjects.Sprite;
  private mapManager: MapManager;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private wasd: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key } | null = null;

  private tileX: number;
  private tileY: number;
  private isMoving = false;
  private moveTarget: { x: number; y: number } = { x: 0, y: 0 };
  private facing: Direction = DIRECTIONS.DOWN;
  private moveSpeed: number;

  // Callback for when player steps on an encounter zone
  public onEncounterStep: (() => void) | null = null;
  // Callback for map transitions
  public onMapTransition: ((targetMap: string, targetX: number, targetY: number) => void) | null = null;

  constructor(scene: Phaser.Scene, mapManager: MapManager, tileX: number, tileY: number) {
    this.scene = scene;
    this.mapManager = mapManager;
    this.tileX = tileX;
    this.tileY = tileY;
    this.moveSpeed = PLAYER_SPEED;

    // Create sprite at tile position
    this.sprite = scene.add.sprite(
      tileX * TILE_SIZE + TILE_SIZE / 2,
      tileY * TILE_SIZE + TILE_SIZE / 2,
      'player',
      0
    );
    this.sprite.setDepth(10);

    // Set up animations
    this.createAnimations();

    // Input
    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.wasd = {
        W: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
    }
  }

  private createAnimations(): void {
    const anims = this.scene.anims;

    if (!anims.exists('player-walk-down')) {
      anims.create({
        key: 'player-walk-down',
        frames: [{ key: 'player', frame: 0 }, { key: 'player', frame: 1 }, { key: 'player', frame: 2 }, { key: 'player', frame: 3 }],
        frameRate: 8,
        repeat: -1,
      });
    }
    if (!anims.exists('player-walk-left')) {
      anims.create({
        key: 'player-walk-left',
        frames: [{ key: 'player', frame: 4 }, { key: 'player', frame: 5 }, { key: 'player', frame: 6 }, { key: 'player', frame: 7 }],
        frameRate: 8,
        repeat: -1,
      });
    }
    if (!anims.exists('player-walk-right')) {
      anims.create({
        key: 'player-walk-right',
        frames: [{ key: 'player', frame: 8 }, { key: 'player', frame: 9 }, { key: 'player', frame: 10 }, { key: 'player', frame: 11 }],
        frameRate: 8,
        repeat: -1,
      });
    }
    if (!anims.exists('player-walk-up')) {
      anims.create({
        key: 'player-walk-up',
        frames: [{ key: 'player', frame: 12 }, { key: 'player', frame: 13 }, { key: 'player', frame: 14 }, { key: 'player', frame: 15 }],
        frameRate: 8,
        repeat: -1,
      });
    }
  }

  update(delta: number): void {
    if (this.isMoving) {
      this.continueMovement(delta);
    } else {
      this.checkInput();
    }
  }

  private checkInput(): void {
    if (!this.cursors || !this.wasd) return;

    let dir: Direction | null = null;

    if (this.cursors.up.isDown || this.wasd.W.isDown) {
      dir = DIRECTIONS.UP;
    } else if (this.cursors.down.isDown || this.wasd.S.isDown) {
      dir = DIRECTIONS.DOWN;
    } else if (this.cursors.left.isDown || this.wasd.A.isDown) {
      dir = DIRECTIONS.LEFT;
    } else if (this.cursors.right.isDown || this.wasd.D.isDown) {
      dir = DIRECTIONS.RIGHT;
    }

    if (dir) {
      this.facing = dir;
      this.tryMove(dir);
    } else {
      // Stop animation when not moving
      this.sprite.anims.stop();
      this.setIdleFrame();
    }
  }

  private tryMove(direction: Direction): void {
    let nextX = this.tileX;
    let nextY = this.tileY;

    switch (direction) {
      case DIRECTIONS.UP: nextY--; break;
      case DIRECTIONS.DOWN: nextY++; break;
      case DIRECTIONS.LEFT: nextX--; break;
      case DIRECTIONS.RIGHT: nextX++; break;
    }

    // Check collision
    if (this.mapManager.getCollision(nextX, nextY)) {
      // Can't move - just face that direction
      this.sprite.play(`player-walk-${direction}`, true);
      this.sprite.anims.stop();
      this.setIdleFrame();
      return;
    }

    // Check map exit
    const exit = this.mapManager.checkExit(nextX, nextY);
    if (exit && this.onMapTransition) {
      this.onMapTransition(exit.targetMap, exit.targetX, exit.targetY);
      return;
    }

    // Start movement
    this.isMoving = true;
    this.tileX = nextX;
    this.tileY = nextY;
    this.moveTarget = {
      x: nextX * TILE_SIZE + TILE_SIZE / 2,
      y: nextY * TILE_SIZE + TILE_SIZE / 2,
    };

    // Play walk animation
    this.sprite.play(`player-walk-${direction}`, true);

    // Update store
    const state = gameStore.getState();
    gameStore.getState().setPlayerPosition(nextX, nextY, state.playerPosition.map);
    gameStore.getState().setPlayerDirection(direction);
  }

  private continueMovement(delta: number): void {
    const dx = this.moveTarget.x - this.sprite.x;
    const dy = this.moveTarget.y - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 1) {
      // Arrived at target
      this.sprite.x = this.moveTarget.x;
      this.sprite.y = this.moveTarget.y;
      this.isMoving = false;

      // Check encounter zone
      if (this.mapManager.isEncounterZone(this.tileX, this.tileY)) {
        if (this.onEncounterStep) {
          this.onEncounterStep();
        }
      }
    } else {
      // Move toward target
      const step = this.moveSpeed * (delta / 1000);
      const ratio = Math.min(step / dist, 1);
      this.sprite.x += dx * ratio;
      this.sprite.y += dy * ratio;
    }
  }

  private setIdleFrame(): void {
    switch (this.facing) {
      case DIRECTIONS.DOWN: this.sprite.setFrame(0); break;
      case DIRECTIONS.LEFT: this.sprite.setFrame(4); break;
      case DIRECTIONS.RIGHT: this.sprite.setFrame(8); break;
      case DIRECTIONS.UP: this.sprite.setFrame(12); break;
    }
  }

  getSprite(): Phaser.GameObjects.Sprite {
    return this.sprite;
  }

  getTileX(): number {
    return this.tileX;
  }

  getTileY(): number {
    return this.tileY;
  }

  setPosition(tileX: number, tileY: number): void {
    this.tileX = tileX;
    this.tileY = tileY;
    this.sprite.x = tileX * TILE_SIZE + TILE_SIZE / 2;
    this.sprite.y = tileY * TILE_SIZE + TILE_SIZE / 2;
    this.isMoving = false;
  }

  setEnabled(enabled: boolean): void {
    if (!enabled) {
      this.sprite.anims.stop();
      this.setIdleFrame();
      this.isMoving = false;
    }
  }
}
