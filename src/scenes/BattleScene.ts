import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants';
import { Pokemon } from '../store/gameStore';
import {
  createBattleState,
  executeTurn,
  BattleState,
  BattleAction,
  TurnResult,
} from '../systems/BattleSystem';
import { xpYield, xpForLevel } from '../pokemon/PokemonModel';
import { gameStore } from '../store/gameStore';

interface BattleSceneData {
  playerPokemon: Pokemon;
  wildPokemon: Pokemon;
}

export class BattleScene extends Phaser.Scene {
  private battleState!: BattleState;
  private playerPokemon!: Pokemon;
  private enemyPokemon!: Pokemon;

  // Sprites
  private playerSprite!: Phaser.GameObjects.Image;
  private enemySprite!: Phaser.GameObjects.Image;

  // HP bars
  private playerHpBar!: Phaser.GameObjects.Rectangle;
  private playerHpBg!: Phaser.GameObjects.Rectangle;
  private enemyHpBar!: Phaser.GameObjects.Rectangle;
  private enemyHpBg!: Phaser.GameObjects.Rectangle;

  // Text
  private playerNameText!: Phaser.GameObjects.Text;
  private playerHpText!: Phaser.GameObjects.Text;
  private playerLevelText!: Phaser.GameObjects.Text;
  private enemyNameText!: Phaser.GameObjects.Text;
  private enemyHpText!: Phaser.GameObjects.Text;
  private enemyLevelText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;

  // Menu
  private menuContainer!: Phaser.GameObjects.Container;
  private moveMenuContainer!: Phaser.GameObjects.Container;
  private menuButtons: Phaser.GameObjects.Text[] = [];
  private moveButtons: Phaser.GameObjects.Text[] = [];
  private selectedMenuIndex = 0;
  private selectedMoveIndex = 0;
  private inMoveMenu = false;

  // State
  private animating = false;
  private battleOver = false;

  constructor() {
    super({ key: 'BattleScene' });
  }

  init(data: BattleSceneData): void {
    this.playerPokemon = data.playerPokemon;
    this.enemyPokemon = data.wildPokemon;
    this.animating = false;
    this.battleOver = false;
    this.inMoveMenu = false;
    this.selectedMenuIndex = 0;
    this.selectedMoveIndex = 0;
  }

  create(): void {
    this.battleState = createBattleState(this.playerPokemon, this.enemyPokemon);

    // Background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x88bbaa);

    // Ground line
    this.add.rectangle(GAME_WIDTH / 2, 180, GAME_WIDTH, 4, 0x556655);

    // Battle platform - enemy
    this.add.ellipse(340, 110, 120, 24, 0x77aa77);

    // Battle platform - player
    this.add.ellipse(120, 180, 130, 28, 0x77aa77);

    // Enemy sprite (top right)
    this.enemySprite = this.add.image(340, 75, this.enemyPokemon.spriteKey + '-front');
    this.enemySprite.setScale(2);

    // Player sprite (bottom left, back view)
    this.playerSprite = this.add.image(120, 145, this.playerPokemon.spriteKey + '-back');
    this.playerSprite.setScale(2);

    // Enemy info box (top left)
    this.add.rectangle(110, 30, 200, 50, 0x222222, 0.8).setStrokeStyle(2, 0xffffff);
    this.enemyNameText = this.add.text(20, 12, this.enemyPokemon.name, {
      fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
    });
    this.enemyLevelText = this.add.text(160, 12, `Lv${this.enemyPokemon.level}`, {
      fontSize: '12px', color: '#cccccc', fontFamily: 'monospace',
    });
    this.enemyHpBg = this.add.rectangle(110, 38, 160, 8, 0x444444);
    this.enemyHpBar = this.add.rectangle(110, 38, 160, 8, 0x44cc44);
    this.enemyHpText = this.add.text(110, 48, '', {
      fontSize: '8px', color: '#aaa', fontFamily: 'monospace',
    }).setOrigin(0.5, 0);

    // Player info box (bottom right)
    this.add.rectangle(370, 155, 200, 60, 0x222222, 0.8).setStrokeStyle(2, 0xffffff);
    this.playerNameText = this.add.text(280, 132, this.playerPokemon.name, {
      fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
    });
    this.playerLevelText = this.add.text(430, 132, `Lv${this.playerPokemon.level}`, {
      fontSize: '12px', color: '#cccccc', fontFamily: 'monospace',
    });
    this.playerHpBg = this.add.rectangle(370, 155, 160, 8, 0x444444);
    this.playerHpBar = this.add.rectangle(370, 155, 160, 8, 0x44cc44);
    this.playerHpText = this.add.text(290, 165, '', {
      fontSize: '10px', color: '#ffffff', fontFamily: 'monospace',
    });

    this.updateHpDisplay();

    // Message box (bottom)
    this.add.rectangle(GAME_WIDTH / 2, 260, GAME_WIDTH - 16, 60, 0x222222, 0.9)
      .setStrokeStyle(2, 0xffffff);
    this.messageText = this.add.text(20, 238, '', {
      fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
      wordWrap: { width: GAME_WIDTH - 40 },
    });

    // Main menu (Fight / Run)
    this.createMainMenu();

    // Move selection menu (hidden initially)
    this.createMoveMenu();

    // Intro animation
    this.animating = true;
    this.showMessage(`A wild ${this.enemyPokemon.name} appeared!`, () => {
      this.animating = false;
      this.showMainMenu();
    });

    // Keyboard input
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
        if (this.animating || this.battleOver) return;
        this.handleInput(event.code);
      });
    }

    // Entrance animation
    this.enemySprite.x = GAME_WIDTH + 50;
    this.tweens.add({
      targets: this.enemySprite,
      x: 340,
      duration: 500,
      ease: 'Power2',
    });
    this.playerSprite.x = -50;
    this.tweens.add({
      targets: this.playerSprite,
      x: 120,
      duration: 500,
      ease: 'Power2',
    });
  }

  private createMainMenu(): void {
    this.menuContainer = this.add.container(GAME_WIDTH - 140, 232);

    const bg = this.add.rectangle(60, 28, 130, 56, 0x333333, 0.95)
      .setStrokeStyle(2, 0xffffff);
    this.menuContainer.add(bg);

    const labels = ['FIGHT', 'RUN'];
    this.menuButtons = labels.map((label, i) => {
      const txt = this.add.text(16, 8 + i * 22, label, {
        fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
      });
      this.menuContainer.add(txt);
      return txt;
    });

    this.menuContainer.setVisible(false);
  }

  private createMoveMenu(): void {
    this.moveMenuContainer = this.add.container(8, 232);

    const bg = this.add.rectangle(GAME_WIDTH / 2 - 8, 28, GAME_WIDTH - 16, 56, 0x333333, 0.95)
      .setStrokeStyle(2, 0xffffff);
    this.moveMenuContainer.add(bg);

    this.moveButtons = [];
    this.moveMenuContainer.setVisible(false);
  }

  private showMainMenu(): void {
    this.menuContainer.setVisible(true);
    this.moveMenuContainer.setVisible(false);
    this.inMoveMenu = false;
    this.selectedMenuIndex = 0;
    this.updateMenuHighlight();
    this.showMessage('What will you do?');
  }

  private showMoveMenu(): void {
    this.menuContainer.setVisible(false);
    this.moveMenuContainer.setVisible(true);
    this.inMoveMenu = true;
    this.selectedMoveIndex = 0;

    // Clear old move buttons
    this.moveButtons.forEach(b => b.destroy());
    this.moveButtons = [];

    // Create move buttons
    const moves = this.playerPokemon.moves;
    moves.forEach((move, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const txt = this.add.text(
        16 + col * 200,
        8 + row * 22,
        `${move.name}  ${move.pp}/${move.maxPp}`,
        { fontSize: '11px', color: '#ffffff', fontFamily: 'monospace' }
      );
      this.moveMenuContainer.add(txt);
      this.moveButtons.push(txt);
    });

    // Back button
    const backBtn = this.add.text(400, 36, 'BACK', {
      fontSize: '11px', color: '#aaaaaa', fontFamily: 'monospace',
    });
    this.moveMenuContainer.add(backBtn);
    this.moveButtons.push(backBtn);

    this.updateMoveHighlight();

    // Show move type info
    if (moves[0]) {
      this.showMessage(`Type: ${moves[0].type.toUpperCase()} | Power: ${moves[0].power || '-'}`);
    }
  }

  private handleInput(code: string): void {
    if (this.inMoveMenu) {
      this.handleMoveMenuInput(code);
    } else {
      this.handleMainMenuInput(code);
    }
  }

  private handleMainMenuInput(code: string): void {
    if (code === 'ArrowUp' || code === 'KeyW') {
      this.selectedMenuIndex = Math.max(0, this.selectedMenuIndex - 1);
      this.updateMenuHighlight();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.selectedMenuIndex = Math.min(1, this.selectedMenuIndex + 1);
      this.updateMenuHighlight();
    } else if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      if (this.selectedMenuIndex === 0) {
        // FIGHT
        this.showMoveMenu();
      } else {
        // RUN
        this.executeAction({ type: 'run' });
      }
    }
  }

  private handleMoveMenuInput(code: string): void {
    const moveCount = this.playerPokemon.moves.length;
    const totalButtons = moveCount + 1; // moves + BACK

    if (code === 'ArrowLeft' || code === 'KeyA') {
      if (this.selectedMoveIndex % 2 === 1 && this.selectedMoveIndex < moveCount) {
        this.selectedMoveIndex--;
      }
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      if (this.selectedMoveIndex % 2 === 0 && this.selectedMoveIndex + 1 < moveCount) {
        this.selectedMoveIndex++;
      }
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      if (this.selectedMoveIndex >= totalButtons - 1) {
        // From BACK, go to last move
        this.selectedMoveIndex = moveCount - 1;
      } else if (this.selectedMoveIndex >= 2) {
        this.selectedMoveIndex -= 2;
      }
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      if (this.selectedMoveIndex + 2 < moveCount) {
        this.selectedMoveIndex += 2;
      } else {
        this.selectedMoveIndex = totalButtons - 1; // BACK
      }
    } else if (code === 'Escape' || code === 'KeyX') {
      this.showMainMenu();
      return;
    } else if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      if (this.selectedMoveIndex >= moveCount) {
        // BACK
        this.showMainMenu();
      } else {
        // Selected a move
        const move = this.playerPokemon.moves[this.selectedMoveIndex];
        if (move.pp <= 0) {
          this.showMessage('No PP left for this move!');
          return;
        }
        this.executeAction({ type: 'move', moveIndex: this.selectedMoveIndex });
      }
    }

    this.updateMoveHighlight();

    // Update move info text
    if (this.selectedMoveIndex < moveCount) {
      const move = this.playerPokemon.moves[this.selectedMoveIndex];
      this.showMessage(`Type: ${move.type.toUpperCase()} | Power: ${move.power || '-'} | PP: ${move.pp}/${move.maxPp}`);
    }
  }

  private updateMenuHighlight(): void {
    this.menuButtons.forEach((btn, i) => {
      btn.setText((i === this.selectedMenuIndex ? '> ' : '  ') + (i === 0 ? 'FIGHT' : 'RUN'));
      btn.setColor(i === this.selectedMenuIndex ? '#ffff00' : '#ffffff');
    });
  }

  private updateMoveHighlight(): void {
    this.moveButtons.forEach((btn, i) => {
      const isSelected = i === this.selectedMoveIndex;
      if (i < this.playerPokemon.moves.length) {
        const move = this.playerPokemon.moves[i];
        btn.setText((isSelected ? '> ' : '  ') + `${move.name}  ${move.pp}/${move.maxPp}`);
      } else {
        btn.setText((isSelected ? '> ' : '  ') + 'BACK');
      }
      btn.setColor(isSelected ? '#ffff00' : '#ffffff');
    });
  }

  private async executeAction(action: BattleAction): Promise<void> {
    this.animating = true;
    this.menuContainer.setVisible(false);
    this.moveMenuContainer.setVisible(false);

    if (action.type === 'run') {
      const results = executeTurn(this.battleState, action);
      if (this.battleState.result === 'run') {
        await this.showMessageAsync('Got away safely!');
        this.endBattle();
        return;
      }
      await this.showMessageAsync("Couldn't escape!");
      // Enemy gets a free attack
      for (const result of results) {
        await this.animateTurnResult(result);
      }
    } else {
      const results = executeTurn(this.battleState, action);
      for (const result of results) {
        await this.animateTurnResult(result);
      }
    }

    if (this.battleState.isOver) {
      if (this.battleState.result === 'win') {
        await this.handleVictory();
      } else if (this.battleState.result === 'lose') {
        await this.handleDefeat();
      }
      this.endBattle();
      return;
    }

    this.animating = false;
    this.showMainMenu();
  }

  private async animateTurnResult(result: TurnResult): Promise<void> {
    const attackerName = result.attacker === 'player'
      ? this.playerPokemon.name
      : this.enemyPokemon.name;

    await this.showMessageAsync(`${attackerName} used ${result.moveName}!`);

    if (result.missed) {
      await this.showMessageAsync("It missed!");
      return;
    }

    if (result.damage > 0) {
      // Hit animation
      const targetSprite = result.attacker === 'player' ? this.enemySprite : this.playerSprite;
      await this.flashSprite(targetSprite);

      // Update HP
      this.updateHpDisplay();

      // Effectiveness message
      if (result.effectiveness >= 2) {
        await this.showMessageAsync("It's super effective!");
      } else if (result.effectiveness > 0 && result.effectiveness < 1) {
        await this.showMessageAsync("It's not very effective...");
      } else if (result.effectiveness === 0) {
        await this.showMessageAsync("It had no effect!");
      }

      if (result.targetFainted) {
        const faintedName = result.attacker === 'player'
          ? this.enemyPokemon.name
          : this.playerPokemon.name;
        await this.showMessageAsync(`${faintedName} fainted!`);

        // Faint animation
        const faintedSprite = result.attacker === 'player' ? this.enemySprite : this.playerSprite;
        await new Promise<void>(resolve => {
          this.tweens.add({
            targets: faintedSprite,
            alpha: 0,
            y: faintedSprite.y + 20,
            duration: 500,
            onComplete: () => resolve(),
          });
        });
      }
    } else if (result.damage === 0 && !result.missed) {
      // Status move
      await this.showMessageAsync(`But nothing happened...`);
    }
  }

  private async handleVictory(): Promise<void> {
    const xp = xpYield(this.enemyPokemon.level);
    this.playerPokemon.xp += xp;
    await this.showMessageAsync(`${this.playerPokemon.name} gained ${xp} EXP!`);

    // Check level up
    const nextLevelXp = xpForLevel(this.playerPokemon.level + 1);
    if (this.playerPokemon.xp >= nextLevelXp) {
      this.playerPokemon.level++;
      // Recalculate stats (simplified - just boost proportionally)
      const hpRatio = this.playerPokemon.stats.hp / this.playerPokemon.stats.maxHp;
      this.playerPokemon.stats.maxHp += 2;
      this.playerPokemon.stats.hp = Math.ceil(this.playerPokemon.stats.maxHp * hpRatio);
      this.playerPokemon.stats.attack += 1;
      this.playerPokemon.stats.defense += 1;
      this.playerPokemon.stats.spAttack += 1;
      this.playerPokemon.stats.spDefense += 1;
      this.playerPokemon.stats.speed += 1;
      await this.showMessageAsync(`${this.playerPokemon.name} grew to level ${this.playerPokemon.level}!`);
    }
  }

  private async handleDefeat(): Promise<void> {
    await this.showMessageAsync('You blacked out...');
    // Heal player's Pokemon
    this.playerPokemon.stats.hp = this.playerPokemon.stats.maxHp;
    for (const move of this.playerPokemon.moves) {
      move.pp = move.maxPp;
    }
  }

  private endBattle(): void {
    this.battleOver = true;
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // Update the party in the store with battle results
      const state = gameStore.getState();
      const partyIdx = state.party.findIndex(p => p.id === this.playerPokemon.id);
      if (partyIdx >= 0) {
        const updatedParty = [...state.party];
        updatedParty[partyIdx] = this.playerPokemon;
        // Directly set via store internals (zustand vanilla)
        gameStore.setState({ party: updatedParty });
      }
      this.scene.start('OverworldScene', {
        map: state.playerPosition.map,
        playerX: state.playerPosition.x,
        playerY: state.playerPosition.y,
      });
    });
  }

  private updateHpDisplay(): void {
    // Player HP
    const playerRatio = Math.max(0, this.playerPokemon.stats.hp / this.playerPokemon.stats.maxHp);
    this.playerHpBar.width = 160 * playerRatio;
    this.playerHpBar.setFillStyle(this.getHpColor(playerRatio));
    this.playerHpText.setText(`${this.playerPokemon.stats.hp}/${this.playerPokemon.stats.maxHp}`);

    // Enemy HP
    const enemyRatio = Math.max(0, this.enemyPokemon.stats.hp / this.enemyPokemon.stats.maxHp);
    this.enemyHpBar.width = 160 * enemyRatio;
    this.enemyHpBar.setFillStyle(this.getHpColor(enemyRatio));
    this.enemyHpText.setText(`${this.enemyPokemon.stats.hp}/${this.enemyPokemon.stats.maxHp}`);
  }

  private getHpColor(ratio: number): number {
    if (ratio > 0.5) return 0x44cc44;
    if (ratio > 0.2) return 0xcccc44;
    return 0xcc4444;
  }

  private showMessage(text: string, callback?: () => void): void {
    this.messageText.setText(text);
    if (callback) {
      this.time.delayedCall(1200, callback);
    }
  }

  private showMessageAsync(text: string, duration = 1200): Promise<void> {
    return new Promise(resolve => {
      this.messageText.setText(text);
      this.time.delayedCall(duration, resolve);
    });
  }

  private flashSprite(sprite: Phaser.GameObjects.Image): Promise<void> {
    return new Promise(resolve => {
      this.tweens.add({
        targets: sprite,
        alpha: 0.2,
        duration: 80,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          sprite.alpha = 1;
          resolve();
        },
      });
    });
  }
}
