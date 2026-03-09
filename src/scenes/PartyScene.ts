import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants';
import { gameStore, Pokemon } from '../store/gameStore';

interface PartySceneData {
  returnScene: string;
  returnData?: Record<string, unknown>;
}

export class PartyScene extends Phaser.Scene {
  private selectedIndex = 0;
  private swapIndex: number | null = null;
  private slots: Phaser.GameObjects.Container[] = [];
  private detailText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;
  private returnScene = 'OverworldScene';
  private returnData: Record<string, unknown> = {};

  constructor() {
    super({ key: 'PartyScene' });
  }

  init(data: PartySceneData): void {
    this.returnScene = data.returnScene ?? 'OverworldScene';
    this.returnData = data.returnData ?? {};
    this.selectedIndex = 0;
    this.swapIndex = null;
  }

  create(): void {
    // Background
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x223344);

    // Title
    this.add.text(GAME_WIDTH / 2, 12, 'PARTY', {
      fontSize: '16px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold',
    }).setOrigin(0.5);

    // Build party slots
    this.buildSlots();

    // Detail panel (right side, shows stats of selected Pokemon)
    this.add.rectangle(380, 190, 180, 160, 0x112233, 0.9).setStrokeStyle(1, 0x4488aa);
    this.detailText = this.add.text(296, 118, '', {
      fontSize: '9px', color: '#ccddee', fontFamily: 'monospace',
      lineSpacing: 4,
    });

    // Instructions
    this.instructionText = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 14, 'Z:Select  X/Esc:Back', {
      fontSize: '9px', color: '#667788', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.updateSelection();

    // Input
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
        this.handleInput(event.code);
      });
    }
  }

  private buildSlots(): void {
    this.slots.forEach(s => s.destroy());
    this.slots = [];

    const state = gameStore.getState();
    const party = state.party;

    for (let i = 0; i < 6; i++) {
      const y = 34 + i * 42;
      const container = this.add.container(10, y);

      // Slot background
      const bg = this.add.rectangle(130, 18, 260, 38, 0x334455, 0.8).setStrokeStyle(1, 0x556677);
      container.add(bg);

      if (i < party.length) {
        const p = party[i];

        // Sprite
        const sprite = this.add.image(24, 18, p.spriteKey + '-front').setScale(0.7);
        container.add(sprite);

        // Name + level
        const nameText = this.add.text(50, 4, `${p.name}  Lv${p.level}`, {
          fontSize: '11px', color: '#ffffff', fontFamily: 'monospace',
        });
        container.add(nameText);

        // HP bar
        const hpBg = this.add.rectangle(160, 26, 80, 6, 0x444444);
        container.add(hpBg);
        const ratio = Math.max(0, p.stats.hp / p.stats.maxHp);
        const hpColor = ratio > 0.5 ? 0x44cc44 : ratio > 0.2 ? 0xcccc44 : 0xcc4444;
        const hpBar = this.add.rectangle(160, 26, 80 * ratio, 6, hpColor);
        container.add(hpBar);

        // HP text
        const hpText = this.add.text(210, 18, `${p.stats.hp}/${p.stats.maxHp}`, {
          fontSize: '9px', color: '#aabbcc', fontFamily: 'monospace',
        });
        container.add(hpText);

        // Type badge
        const typeStr = p.types.filter(Boolean).join('/');
        const typeText = this.add.text(50, 22, typeStr.toUpperCase(), {
          fontSize: '8px', color: '#88aacc', fontFamily: 'monospace',
        });
        container.add(typeText);

        // Fainted indicator
        if (p.stats.hp <= 0) {
          const fnt = this.add.text(240, 4, 'FNT', {
            fontSize: '9px', color: '#cc4444', fontFamily: 'monospace',
          });
          container.add(fnt);
        }
      } else {
        // Empty slot
        const emptyText = this.add.text(100, 10, '- empty -', {
          fontSize: '10px', color: '#445566', fontFamily: 'monospace',
        });
        container.add(emptyText);
      }

      this.slots.push(container);
    }
  }

  private handleInput(code: string): void {
    const state = gameStore.getState();
    const partySize = state.party.length;

    if (code === 'ArrowUp' || code === 'KeyW') {
      this.selectedIndex = Math.max(0, this.selectedIndex - 1);
      this.updateSelection();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.selectedIndex = Math.min(partySize - 1, this.selectedIndex + 1);
      this.updateSelection();
    } else if (code === 'Escape' || code === 'KeyX') {
      if (this.swapIndex !== null) {
        this.swapIndex = null;
        this.instructionText.setText('Z:Select  X/Esc:Back');
        this.updateSelection();
      } else {
        this.goBack();
      }
    } else if (code === 'Enter' || code === 'Space' || code === 'KeyZ') {
      if (this.swapIndex !== null) {
        // Execute swap
        this.swapPartyMembers(this.swapIndex, this.selectedIndex);
        this.swapIndex = null;
        this.instructionText.setText('Z:Select  X/Esc:Back');
        this.buildSlots();
        this.updateSelection();
      } else {
        // Start swap mode
        this.swapIndex = this.selectedIndex;
        this.instructionText.setText('Choose swap target (X:Cancel)');
        this.updateSelection();
      }
    }
  }

  private updateSelection(): void {
    const state = gameStore.getState();

    this.slots.forEach((slot, i) => {
      const bg = slot.getAt(0) as Phaser.GameObjects.Rectangle;
      if (i === this.selectedIndex) {
        bg.setStrokeStyle(2, 0xffff00);
        bg.setFillStyle(0x445566, 0.9);
      } else if (i === this.swapIndex) {
        bg.setStrokeStyle(2, 0x44ff44);
        bg.setFillStyle(0x334455, 0.8);
      } else {
        bg.setStrokeStyle(1, 0x556677);
        bg.setFillStyle(0x334455, 0.8);
      }
    });

    // Update detail panel
    if (this.selectedIndex < state.party.length) {
      const p = state.party[this.selectedIndex];
      this.showDetail(p);
    } else {
      this.detailText.setText('');
    }
  }

  private showDetail(p: Pokemon): void {
    const lines = [
      p.name,
      `Level ${p.level}`,
      `Type: ${p.types.filter(Boolean).join('/')}`,
      `HP: ${p.stats.hp}/${p.stats.maxHp}`,
      `ATK: ${p.stats.attack}  DEF: ${p.stats.defense}`,
      `SPA: ${p.stats.spAttack}  SPD: ${p.stats.spDefense}`,
      `SPE: ${p.stats.speed}`,
      '',
      'Moves:',
      ...p.moves.map(m => ` ${m.name} (${m.type})`),
    ];
    this.detailText.setText(lines.join('\n'));
  }

  private swapPartyMembers(a: number, b: number): void {
    if (a === b) return;
    const state = gameStore.getState();
    const party = [...state.party];
    [party[a], party[b]] = [party[b], party[a]];
    gameStore.setState({ party });
  }

  private goBack(): void {
    const state = gameStore.getState();
    this.scene.start(this.returnScene, {
      map: state.playerPosition.map,
      playerX: state.playerPosition.x,
      playerY: state.playerPosition.y,
      ...this.returnData,
    });
  }
}
