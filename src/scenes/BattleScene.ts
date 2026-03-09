import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants';
import { Pokemon, gameStore } from '../store/gameStore';
import {
  createBattleState,
  executeTurn,
  calculateDamage,
  doesMoveHit,
  BattleState,
  BattleAction,
  TurnResult,
} from '../systems/BattleSystem';
import { attemptCatch, BallType } from '../systems/CatchSystem';
import { xpYield, xpForLevel } from '../pokemon/PokemonModel';

interface BattleSceneData {
  playerPokemon: Pokemon;
  wildPokemon: Pokemon;
}

type MenuMode = 'main' | 'moves' | 'bag' | 'party';

const MAIN_LABELS = ['FIGHT', 'BAG', 'PKMN', 'RUN'];

export class BattleScene extends Phaser.Scene {
  private battleState!: BattleState;
  private playerPokemon!: Pokemon;
  private enemyPokemon!: Pokemon;

  // Sprites
  private playerSprite!: Phaser.GameObjects.Image;
  private enemySprite!: Phaser.GameObjects.Image;

  // Info display
  private playerHpBar!: Phaser.GameObjects.Rectangle;
  private enemyHpBar!: Phaser.GameObjects.Rectangle;
  private playerNameText!: Phaser.GameObjects.Text;
  private playerHpText!: Phaser.GameObjects.Text;
  private playerLevelText!: Phaser.GameObjects.Text;
  private enemyNameText!: Phaser.GameObjects.Text;
  private enemyHpText!: Phaser.GameObjects.Text;
  private enemyLevelText!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;

  // Menus
  private menuContainer!: Phaser.GameObjects.Container;
  private subMenuContainer!: Phaser.GameObjects.Container;
  private menuButtons: Phaser.GameObjects.Text[] = [];
  private subMenuButtons: Phaser.GameObjects.Text[] = [];

  // Selection state
  private menuMode: MenuMode = 'main';
  private selectedIndex = 0;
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
    this.menuMode = 'main';
    this.selectedIndex = 0;
  }

  create(): void {
    this.battleState = createBattleState(this.playerPokemon, this.enemyPokemon);

    // Background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x88bbaa);
    this.add.rectangle(GAME_WIDTH / 2, 180, GAME_WIDTH, 4, 0x556655);
    this.add.ellipse(340, 110, 120, 24, 0x77aa77);
    this.add.ellipse(120, 180, 130, 28, 0x77aa77);

    // Sprites
    this.enemySprite = this.add.image(340, 75, this.enemyPokemon.spriteKey + '-front').setScale(2);
    this.playerSprite = this.add.image(120, 145, this.playerPokemon.spriteKey + '-back').setScale(2);

    // Enemy info box
    this.add.rectangle(110, 30, 200, 50, 0x222222, 0.8).setStrokeStyle(2, 0xffffff);
    this.enemyNameText = this.add.text(20, 12, this.enemyPokemon.name, {
      fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
    });
    this.enemyLevelText = this.add.text(160, 12, `Lv${this.enemyPokemon.level}`, {
      fontSize: '12px', color: '#cccccc', fontFamily: 'monospace',
    });
    this.add.rectangle(110, 38, 160, 8, 0x444444);
    this.enemyHpBar = this.add.rectangle(110, 38, 160, 8, 0x44cc44);
    this.enemyHpText = this.add.text(110, 48, '', {
      fontSize: '8px', color: '#aaa', fontFamily: 'monospace',
    }).setOrigin(0.5, 0);

    // Player info box
    this.add.rectangle(370, 155, 200, 60, 0x222222, 0.8).setStrokeStyle(2, 0xffffff);
    this.playerNameText = this.add.text(280, 132, this.playerPokemon.name, {
      fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
    });
    this.playerLevelText = this.add.text(430, 132, `Lv${this.playerPokemon.level}`, {
      fontSize: '12px', color: '#cccccc', fontFamily: 'monospace',
    });
    this.add.rectangle(370, 155, 160, 8, 0x444444);
    this.playerHpBar = this.add.rectangle(370, 155, 160, 8, 0x44cc44);
    this.playerHpText = this.add.text(290, 165, '', {
      fontSize: '10px', color: '#ffffff', fontFamily: 'monospace',
    });

    this.updateHpDisplay();

    // Message box
    this.add.rectangle(GAME_WIDTH / 2, 260, GAME_WIDTH - 16, 60, 0x222222, 0.9)
      .setStrokeStyle(2, 0xffffff);
    this.messageText = this.add.text(20, 238, '', {
      fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
      wordWrap: { width: GAME_WIDTH - 40 },
    });

    // Main menu (2x2 grid: FIGHT/BAG/PKMN/RUN)
    this.createMainMenu();

    // Sub-menu (used for moves, bag, party)
    this.subMenuContainer = this.add.container(8, 232);
    const subBg = this.add.rectangle(GAME_WIDTH / 2 - 8, 28, GAME_WIDTH - 16, 56, 0x333333, 0.95)
      .setStrokeStyle(2, 0xffffff);
    this.subMenuContainer.add(subBg);
    this.subMenuContainer.setVisible(false);

    // Keyboard input
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
        if (this.animating || this.battleOver) return;
        this.handleInput(event.code);
      });
    }

    // Intro
    this.animating = true;
    this.enemySprite.x = GAME_WIDTH + 50;
    this.playerSprite.x = -50;
    this.tweens.add({ targets: this.enemySprite, x: 340, duration: 500, ease: 'Power2' });
    this.tweens.add({ targets: this.playerSprite, x: 120, duration: 500, ease: 'Power2' });
    this.showMessage(`A wild ${this.enemyPokemon.name} appeared!`, () => {
      this.animating = false;
      this.showMainMenu();
    });
  }

  // ---- Menu creation ----

  private createMainMenu(): void {
    this.menuContainer = this.add.container(GAME_WIDTH - 150, 232);
    const bg = this.add.rectangle(65, 28, 140, 56, 0x333333, 0.95).setStrokeStyle(2, 0xffffff);
    this.menuContainer.add(bg);

    this.menuButtons = MAIN_LABELS.map((label, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const txt = this.add.text(10 + col * 68, 8 + row * 22, label, {
        fontSize: '12px', color: '#ffffff', fontFamily: 'monospace',
      });
      this.menuContainer.add(txt);
      return txt;
    });
    this.menuContainer.setVisible(false);
  }

  private showMainMenu(): void {
    this.menuMode = 'main';
    this.selectedIndex = 0;
    this.menuContainer.setVisible(true);
    this.subMenuContainer.setVisible(false);
    this.updateMainHighlight();
    this.showMessage('What will you do?');
  }

  private hideAllMenus(): void {
    this.menuContainer.setVisible(false);
    this.subMenuContainer.setVisible(false);
  }

  // ---- Sub-menus ----

  private openSubMenu(mode: MenuMode, items: string[]): void {
    this.menuMode = mode;
    this.selectedIndex = 0;
    this.menuContainer.setVisible(false);

    // Clear old buttons
    this.subMenuButtons.forEach(b => b.destroy());
    this.subMenuButtons = [];

    items.forEach((label, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const txt = this.add.text(16 + col * 200, 8 + row * 22, label, {
        fontSize: '11px', color: '#ffffff', fontFamily: 'monospace',
      });
      this.subMenuContainer.add(txt);
      this.subMenuButtons.push(txt);
    });

    this.subMenuContainer.setVisible(true);
    this.updateSubHighlight();
  }

  private showMoveMenu(): void {
    const items = this.playerPokemon.moves.map(m => `${m.name}  ${m.pp}/${m.maxPp}`);
    items.push('BACK');
    this.openSubMenu('moves', items);

    const move = this.playerPokemon.moves[0];
    if (move) {
      this.showMessage(`Type: ${move.type.toUpperCase()} | Power: ${move.power || '-'}`);
    }
  }

  private showBagMenu(): void {
    const state = gameStore.getState();
    const balls = state.inventory.filter(i => i.type === 'pokeball');
    const items: string[] = balls.map(b => `${b.name} x${b.quantity}`);
    if (items.length === 0) items.push('(empty)');
    items.push('BACK');
    this.openSubMenu('bag', items);
    this.showMessage('Choose an item.');
  }

  private showPartyMenu(): void {
    const state = gameStore.getState();
    const items = state.party.map(p => {
      const tag = p.id === this.playerPokemon.id ? ' [OUT]' : '';
      const fainted = p.stats.hp <= 0 ? ' [FNT]' : '';
      return `${p.name} Lv${p.level} ${p.stats.hp}/${p.stats.maxHp}${tag}${fainted}`;
    });
    items.push('BACK');
    this.openSubMenu('party', items);
    this.showMessage('Choose a Pokemon.');
  }

  // ---- Input handling ----

  private handleInput(code: string): void {
    switch (this.menuMode) {
      case 'main': return this.handleMainInput(code);
      case 'moves': return this.handleMovesInput(code);
      case 'bag': return this.handleBagInput(code);
      case 'party': return this.handlePartyInput(code);
    }
  }

  private handleMainInput(code: string): void {
    const col = this.selectedIndex % 2;
    const row = Math.floor(this.selectedIndex / 2);

    if (code === 'ArrowUp' || code === 'KeyW') {
      if (row > 0) this.selectedIndex -= 2;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      if (row < 1) this.selectedIndex += 2;
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      if (col > 0) this.selectedIndex--;
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      if (col < 1) this.selectedIndex++;
    } else if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      switch (this.selectedIndex) {
        case 0: this.showMoveMenu(); return;
        case 1: this.showBagMenu(); return;
        case 2: this.showPartyMenu(); return;
        case 3: this.executeAction({ type: 'run' }); return;
      }
    }
    this.updateMainHighlight();
  }

  private handleMovesInput(code: string): void {
    const moveCount = this.playerPokemon.moves.length;
    const total = moveCount + 1; // + BACK
    this.navigateSubMenu(code, total, 2);

    if (code === 'Escape' || code === 'KeyX') {
      this.showMainMenu(); return;
    }
    if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      if (this.selectedIndex >= moveCount) {
        this.showMainMenu(); return;
      }
      const move = this.playerPokemon.moves[this.selectedIndex];
      if (move.pp <= 0) {
        this.showMessage('No PP left!'); return;
      }
      this.executeAction({ type: 'move', moveIndex: this.selectedIndex });
      return;
    }

    // Show move info
    if (this.selectedIndex < moveCount) {
      const m = this.playerPokemon.moves[this.selectedIndex];
      this.showMessage(`Type: ${m.type.toUpperCase()} | Power: ${m.power || '-'} | PP: ${m.pp}/${m.maxPp}`);
    }
  }

  private handleBagInput(code: string): void {
    const state = gameStore.getState();
    const balls = state.inventory.filter(i => i.type === 'pokeball');
    const total = (balls.length > 0 ? balls.length : 1) + 1; // items + BACK

    this.navigateSubMenu(code, total, 2);

    if (code === 'Escape' || code === 'KeyX') {
      this.showMainMenu(); return;
    }
    if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      if (this.selectedIndex >= balls.length || balls.length === 0) {
        this.showMainMenu(); return;
      }
      const ball = balls[this.selectedIndex];
      this.useBall(ball.id as BallType);
    }
  }

  private handlePartyInput(code: string): void {
    const state = gameStore.getState();
    const party = state.party;
    const total = party.length + 1; // + BACK

    this.navigateSubMenu(code, total, 2);

    if (code === 'Escape' || code === 'KeyX') {
      this.showMainMenu(); return;
    }
    if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      if (this.selectedIndex >= party.length) {
        this.showMainMenu(); return;
      }
      const chosen = party[this.selectedIndex];
      if (chosen.id === this.playerPokemon.id) {
        this.showMessage(`${chosen.name} is already out!`); return;
      }
      if (chosen.stats.hp <= 0) {
        this.showMessage(`${chosen.name} has fainted!`); return;
      }
      this.switchPokemon(this.selectedIndex);
    }
  }

  private navigateSubMenu(code: string, total: number, cols: number): void {
    const col = this.selectedIndex % cols;
    const row = Math.floor(this.selectedIndex / cols);
    const maxRow = Math.floor((total - 1) / cols);

    if (code === 'ArrowUp' || code === 'KeyW') {
      if (row > 0) this.selectedIndex = Math.min(this.selectedIndex - cols, total - 1);
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      if (row < maxRow) this.selectedIndex = Math.min(this.selectedIndex + cols, total - 1);
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      if (this.selectedIndex > 0) this.selectedIndex--;
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      if (this.selectedIndex < total - 1) this.selectedIndex++;
    }
    this.updateSubHighlight();
  }

  // ---- Highlight ----

  private updateMainHighlight(): void {
    this.menuButtons.forEach((btn, i) => {
      const prefix = i === this.selectedIndex ? '> ' : '  ';
      btn.setText(prefix + MAIN_LABELS[i]);
      btn.setColor(i === this.selectedIndex ? '#ffff00' : '#ffffff');
    });
  }

  private updateSubHighlight(): void {
    this.subMenuButtons.forEach((btn, i) => {
      const isSelected = i === this.selectedIndex;
      const raw = btn.getData('rawLabel') as string | undefined;
      if (!raw) {
        // first time, store raw label
        btn.setData('rawLabel', btn.text.replace(/^> /, '').replace(/^  /, ''));
      }
      const label = (btn.getData('rawLabel') as string) ?? btn.text;
      btn.setText((isSelected ? '> ' : '  ') + label);
      btn.setColor(isSelected ? '#ffff00' : '#ffffff');
    });
  }

  // ---- Actions ----

  private async executeAction(action: BattleAction): Promise<void> {
    this.animating = true;
    this.hideAllMenus();

    if (action.type === 'run') {
      const results = executeTurn(this.battleState, action);
      if (this.battleState.result === 'run') {
        await this.showMessageAsync('Got away safely!');
        this.endBattle(); return;
      }
      await this.showMessageAsync("Couldn't escape!");
      for (const r of results) await this.animateTurnResult(r);
    } else {
      const results = executeTurn(this.battleState, action);
      for (const r of results) await this.animateTurnResult(r);
    }

    if (this.battleState.isOver) {
      await this.handleBattleEnd();
      return;
    }

    this.animating = false;
    this.showMainMenu();
  }

  private async useBall(ballId: BallType): Promise<void> {
    this.animating = true;
    this.hideAllMenus();

    // Deduct ball from inventory
    gameStore.getState().removeItem(ballId, 1);

    const ballName = ballId === 'pokeball' ? 'Poke Ball' : ballId === 'greatball' ? 'Great Ball' : 'Ultra Ball';
    await this.showMessageAsync(`You threw a ${ballName}!`);

    // Ball throw animation (simple arc)
    const ball = this.add.circle(120, 150, 6, 0xffffff).setStrokeStyle(2, 0xff0000);
    await new Promise<void>(resolve => {
      this.tweens.add({
        targets: ball,
        x: 340,
        y: 75,
        duration: 400,
        ease: 'Quad.easeOut',
        onComplete: () => resolve(),
      });
    });

    // Attempt catch
    const result = attemptCatch(this.enemyPokemon, ballId);

    // Shake animation
    for (let i = 0; i < result.shakes; i++) {
      await new Promise<void>(resolve => {
        this.tweens.add({
          targets: ball,
          x: ball.x - 6,
          duration: 100,
          yoyo: true,
          onComplete: () => resolve(),
        });
      });
      await this.delay(300);
    }

    if (result.success) {
      // Catch success
      ball.destroy();
      await new Promise<void>(resolve => {
        this.tweens.add({
          targets: this.enemySprite,
          scaleX: 0,
          scaleY: 0,
          alpha: 0,
          duration: 300,
          onComplete: () => resolve(),
        });
      });

      await this.showMessageAsync(`Gotcha! ${this.enemyPokemon.name} was caught!`);

      // Add to party
      const state = gameStore.getState();
      if (state.party.length < 6) {
        gameStore.getState().addPokemonToParty(this.enemyPokemon);
        await this.showMessageAsync(`${this.enemyPokemon.name} was added to your party!`);
      } else {
        await this.showMessageAsync('Your party is full! (PC not yet implemented)');
      }

      // First catch unlock
      if (!state.hasCreatorUnlock) {
        gameStore.getState().unlockCreator();
        await this.showMessageAsync('You unlocked the Pokemon Creator!', 2000);
        await this.showMessageAsync('You can now design your own Pokemon!', 2000);
      }

      this.battleState.isOver = true;
      this.battleState.result = 'win';
      this.endBattle();
    } else {
      // Catch failed
      ball.destroy();
      await this.showMessageAsync("Oh no! It broke free!");

      // Enemy gets a free attack
      const enemyMove = this.enemyPokemon.moves[Math.floor(Math.random() * this.enemyPokemon.moves.length)];
      if (enemyMove) {
        await this.showMessageAsync(`${this.enemyPokemon.name} used ${enemyMove.name}!`);
        // Simple damage
        if (doesMoveHit(enemyMove) && enemyMove.power > 0) {
          const { damage } = calculateDamage(this.enemyPokemon, this.playerPokemon, enemyMove);
          this.playerPokemon.stats.hp = Math.max(0, this.playerPokemon.stats.hp - damage);
          await this.flashSprite(this.playerSprite);
          this.updateHpDisplay();

          if (this.playerPokemon.stats.hp <= 0) {
            await this.showMessageAsync(`${this.playerPokemon.name} fainted!`);
            if (!this.tryForcedSwitch()) {
              await this.handleDefeat();
              this.endBattle();
              return;
            }
          }
        } else if (!doesMoveHit(enemyMove)) {
          await this.showMessageAsync("It missed!");
        }
      }

      this.animating = false;
      this.showMainMenu();
    }
  }

  private async switchPokemon(partyIndex: number): Promise<void> {
    this.animating = true;
    this.hideAllMenus();

    const state = gameStore.getState();
    const newPokemon = state.party[partyIndex];

    // Save current Pokemon state back to store
    this.syncPlayerToStore();

    await this.showMessageAsync(`Come back, ${this.playerPokemon.name}!`);

    // Switch out animation
    await new Promise<void>(resolve => {
      this.tweens.add({
        targets: this.playerSprite,
        x: -50,
        duration: 300,
        onComplete: () => resolve(),
      });
    });

    // Update references
    this.playerPokemon = newPokemon;
    this.battleState.playerPokemon = newPokemon;

    // Update display
    this.playerSprite.setTexture(newPokemon.spriteKey + '-back');
    this.playerNameText.setText(newPokemon.name);
    this.playerLevelText.setText(`Lv${newPokemon.level}`);
    this.updateHpDisplay();

    await this.showMessageAsync(`Go, ${newPokemon.name}!`);

    // Switch in animation
    await new Promise<void>(resolve => {
      this.tweens.add({
        targets: this.playerSprite,
        x: 120,
        duration: 300,
        onComplete: () => resolve(),
      });
    });

    // Enemy gets a free attack (switching costs a turn)
    const enemyMove = this.enemyPokemon.moves[Math.floor(Math.random() * this.enemyPokemon.moves.length)];
    if (enemyMove) {
      await this.showMessageAsync(`${this.enemyPokemon.name} used ${enemyMove.name}!`);
      if (doesMoveHit(enemyMove) && enemyMove.power > 0) {
        const { damage } = calculateDamage(this.enemyPokemon, this.playerPokemon, enemyMove);
        this.playerPokemon.stats.hp = Math.max(0, this.playerPokemon.stats.hp - damage);
        await this.flashSprite(this.playerSprite);
        this.updateHpDisplay();

        if (this.playerPokemon.stats.hp <= 0) {
          await this.showMessageAsync(`${this.playerPokemon.name} fainted!`);
          if (!this.tryForcedSwitch()) {
            await this.handleDefeat();
            this.endBattle();
            return;
          }
          return; // tryForcedSwitch handles the rest
        }
      } else if (!doesMoveHit(enemyMove)) {
        await this.showMessageAsync("It missed!");
      }
    }

    this.animating = false;
    this.showMainMenu();
  }

  /**
   * When lead Pokemon faints, force a switch if others are alive.
   * Returns true if a switch is possible, false if all fainted (blackout).
   */
  private tryForcedSwitch(): boolean {
    const state = gameStore.getState();
    const aliveIndex = state.party.findIndex(p => p.stats.hp > 0 && p.id !== this.playerPokemon.id);
    if (aliveIndex < 0) return false;

    // Show party menu for forced switch
    this.showMessage('Choose a Pokemon to send out.');
    this.showPartyMenu();
    this.animating = false;
    return true;
  }

  // ---- Turn result animation ----

  private async animateTurnResult(result: TurnResult): Promise<void> {
    const attackerName = result.attacker === 'player' ? this.playerPokemon.name : this.enemyPokemon.name;
    await this.showMessageAsync(`${attackerName} used ${result.moveName}!`);

    if (result.missed) {
      await this.showMessageAsync("It missed!");
      return;
    }

    if (result.damage > 0) {
      const targetSprite = result.attacker === 'player' ? this.enemySprite : this.playerSprite;
      await this.flashSprite(targetSprite);
      this.updateHpDisplay();

      if (result.effectiveness >= 2) await this.showMessageAsync("It's super effective!");
      else if (result.effectiveness > 0 && result.effectiveness < 1) await this.showMessageAsync("It's not very effective...");
      else if (result.effectiveness === 0) await this.showMessageAsync("It had no effect!");

      if (result.targetFainted) {
        const faintedName = result.attacker === 'player' ? this.enemyPokemon.name : this.playerPokemon.name;
        await this.showMessageAsync(`${faintedName} fainted!`);
        const faintedSprite = result.attacker === 'player' ? this.enemySprite : this.playerSprite;
        await new Promise<void>(resolve => {
          this.tweens.add({
            targets: faintedSprite, alpha: 0, y: faintedSprite.y + 20,
            duration: 500, onComplete: () => resolve(),
          });
        });
      }
    } else if (result.damage === 0 && !result.missed) {
      await this.showMessageAsync(`But nothing happened...`);
    }
  }

  // ---- Battle end ----

  private async handleBattleEnd(): Promise<void> {
    if (this.battleState.result === 'win') {
      await this.handleVictory();
    } else if (this.battleState.result === 'lose') {
      // Check for forced switch
      if (this.tryForcedSwitch()) return;
      await this.handleDefeat();
    }
    this.endBattle();
  }

  private async handleVictory(): Promise<void> {
    const xp = xpYield(this.enemyPokemon.level);
    this.playerPokemon.xp += xp;
    await this.showMessageAsync(`${this.playerPokemon.name} gained ${xp} EXP!`);

    const nextLevelXp = xpForLevel(this.playerPokemon.level + 1);
    if (this.playerPokemon.xp >= nextLevelXp) {
      this.playerPokemon.level++;
      const hpRatio = this.playerPokemon.stats.hp / this.playerPokemon.stats.maxHp;
      this.playerPokemon.stats.maxHp += 2;
      this.playerPokemon.stats.hp = Math.ceil(this.playerPokemon.stats.maxHp * hpRatio);
      this.playerPokemon.stats.attack += 1;
      this.playerPokemon.stats.defense += 1;
      this.playerPokemon.stats.spAttack += 1;
      this.playerPokemon.stats.spDefense += 1;
      this.playerPokemon.stats.speed += 1;
      this.updateHpDisplay();
      await this.showMessageAsync(`${this.playerPokemon.name} grew to level ${this.playerPokemon.level}!`);
    }
  }

  private async handleDefeat(): Promise<void> {
    await this.showMessageAsync('You blacked out...');
    // Heal all party Pokemon
    const state = gameStore.getState();
    const healed = state.party.map(p => ({
      ...p,
      stats: { ...p.stats, hp: p.stats.maxHp },
      moves: p.moves.map(m => ({ ...m, pp: m.maxPp })),
    }));
    gameStore.setState({ party: healed });
    this.playerPokemon = healed[0];
  }

  private syncPlayerToStore(): void {
    const state = gameStore.getState();
    const idx = state.party.findIndex(p => p.id === this.playerPokemon.id);
    if (idx >= 0) {
      const updated = [...state.party];
      updated[idx] = this.playerPokemon;
      gameStore.setState({ party: updated });
    }
  }

  private endBattle(): void {
    this.battleOver = true;
    this.syncPlayerToStore();

    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const state = gameStore.getState();
      this.scene.start('OverworldScene', {
        map: state.playerPosition.map,
        playerX: state.playerPosition.x,
        playerY: state.playerPosition.y,
      });
    });
  }

  // ---- Display helpers ----

  private updateHpDisplay(): void {
    const pRatio = Math.max(0, this.playerPokemon.stats.hp / this.playerPokemon.stats.maxHp);
    this.playerHpBar.width = 160 * pRatio;
    this.playerHpBar.setFillStyle(this.getHpColor(pRatio));
    this.playerHpText.setText(`${this.playerPokemon.stats.hp}/${this.playerPokemon.stats.maxHp}`);

    const eRatio = Math.max(0, this.enemyPokemon.stats.hp / this.enemyPokemon.stats.maxHp);
    this.enemyHpBar.width = 160 * eRatio;
    this.enemyHpBar.setFillStyle(this.getHpColor(eRatio));
    this.enemyHpText.setText(`${this.enemyPokemon.stats.hp}/${this.enemyPokemon.stats.maxHp}`);
  }

  private getHpColor(ratio: number): number {
    if (ratio > 0.5) return 0x44cc44;
    if (ratio > 0.2) return 0xcccc44;
    return 0xcc4444;
  }

  private showMessage(text: string, callback?: () => void): void {
    this.messageText.setText(text);
    if (callback) this.time.delayedCall(1200, callback);
  }

  private showMessageAsync(text: string, duration = 1200): Promise<void> {
    return new Promise(resolve => {
      this.messageText.setText(text);
      this.time.delayedCall(duration, resolve);
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => this.time.delayedCall(ms, resolve));
  }

  private flashSprite(sprite: Phaser.GameObjects.Image): Promise<void> {
    return new Promise(resolve => {
      this.tweens.add({
        targets: sprite, alpha: 0.2, duration: 80, yoyo: true, repeat: 2,
        onComplete: () => { sprite.alpha = 1; resolve(); },
      });
    });
  }
}
