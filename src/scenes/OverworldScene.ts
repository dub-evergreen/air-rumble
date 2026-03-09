import Phaser from 'phaser';
import { TILE_SIZE, GAME_WIDTH, GAME_HEIGHT } from '../config/constants';
import { MapManager } from '../maps/MapManager';
import { Player } from '../entities/Player';
import { MAPS } from '../maps/mapData';
import { rollEncounter } from '../systems/EncounterSystem';
import { gameStore } from '../store/gameStore';
import { SPECIES, STARTER_SPECIES_ID, STARTER_LEVEL } from '../pokemon/WildPokemonDB';
import { createPokemon } from '../pokemon/PokemonModel';

interface OverworldData {
  map?: string;
  playerX?: number;
  playerY?: number;
}

export class OverworldScene extends Phaser.Scene {
  private mapManager!: MapManager;
  private player!: Player;
  private mapNameText!: Phaser.GameObjects.Text;
  private transitioning = false;
  private currentMapKey = 'starter-town';
  private playerEnabled = true;

  constructor() {
    super({ key: 'OverworldScene' });
  }

  init(data: OverworldData): void {
    this.currentMapKey = data.map ?? 'starter-town';
    this.transitioning = false;
    this.playerEnabled = true;
  }

  create(data: OverworldData): void {
    // Ensure player has a starter Pokemon
    this.ensureStarterPokemon();

    // Create map manager and load map
    this.mapManager = new MapManager(this);
    this.mapManager.loadMap(this.currentMapKey);

    // Determine player start position
    const mapDef = MAPS[this.currentMapKey];
    const startX = data.playerX ?? mapDef?.playerStart.x ?? 5;
    const startY = data.playerY ?? mapDef?.playerStart.y ?? 5;

    // Create player
    this.player = new Player(this, this.mapManager, startX, startY);

    // Camera setup
    this.cameras.main.startFollow(this.player.getSprite(), true, 0.1, 0.1);
    this.cameras.main.setBounds(
      0,
      0,
      this.mapManager.getMapWidth(),
      this.mapManager.getMapHeight()
    );
    this.cameras.main.setDeadzone(TILE_SIZE * 2, TILE_SIZE * 2);

    // Map name display
    this.mapNameText = this.add.text(GAME_WIDTH / 2, 20, '', {
      fontSize: '12px',
      color: '#ffffff',
      fontFamily: 'monospace',
      backgroundColor: '#000000aa',
      padding: { x: 8, y: 4 },
    })
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(100)
    .setAlpha(0);

    this.showMapName(this.mapManager.getMapName());

    // Set up player callbacks
    this.player.onEncounterStep = () => {
      this.handleEncounterStep();
    };

    this.player.onMapTransition = (targetMap, targetX, targetY) => {
      this.handleMapTransition(targetMap, targetX, targetY);
    };

    // Fade in
    this.cameras.main.fadeIn(300, 0, 0, 0);

    // HUD
    this.createHUD();

    // Menu keys
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-P', () => {
        if (!this.transitioning && this.playerEnabled) {
          this.openPartyMenu();
        }
      });
      this.input.keyboard.on('keydown-ENTER', () => {
        if (!this.transitioning && this.playerEnabled) {
          this.openPartyMenu();
        }
      });
    }
  }

  update(_time: number, delta: number): void {
    if (!this.transitioning && this.playerEnabled) {
      this.player.update(delta);
    }
    this.updateHUD();
  }

  private ensureStarterPokemon(): void {
    const state = gameStore.getState();
    if (state.party.length === 0) {
      const starterSpecies = SPECIES[STARTER_SPECIES_ID];
      if (starterSpecies) {
        const starter = createPokemon(starterSpecies, STARTER_LEVEL);
        gameStore.getState().addPokemonToParty(starter);
      }
    }
  }

  private openPartyMenu(): void {
    this.player.setEnabled(false);
    gameStore.getState().setPlayerPosition(
      this.player.getTileX(),
      this.player.getTileY(),
      this.currentMapKey
    );
    this.scene.start('PartyScene', {
      returnScene: 'OverworldScene',
      returnData: {
        map: this.currentMapKey,
        playerX: this.player.getTileX(),
        playerY: this.player.getTileY(),
      },
    });
  }

  private handleEncounterStep(): void {
    const wildPokemon = rollEncounter(this.currentMapKey);
    if (wildPokemon) {
      this.triggerEncounter(wildPokemon);
    }
  }

  private triggerEncounter(wildPokemon: import('../store/gameStore').Pokemon): void {
    this.playerEnabled = false;
    this.player.setEnabled(false);

    // Flash effect
    this.cameras.main.flash(500, 255, 255, 255);
    this.cameras.main.once('cameraflashcomplete', () => {
      // Get the player's lead Pokemon
      const state = gameStore.getState();
      const leadPokemon = state.party[0];
      if (!leadPokemon) return;

      // Save position before transitioning
      gameStore.getState().setPlayerPosition(
        this.player.getTileX(),
        this.player.getTileY(),
        this.currentMapKey
      );

      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('BattleScene', {
          playerPokemon: leadPokemon,
          wildPokemon,
        });
      });
    });
  }

  private handleMapTransition(targetMap: string, targetX: number, targetY: number): void {
    if (this.transitioning) return;
    this.transitioning = true;
    this.player.setEnabled(false);

    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.restart({ map: targetMap, playerX: targetX, playerY: targetY });
    });
  }

  private showMapName(name: string): void {
    this.mapNameText.setText(name);
    this.mapNameText.setAlpha(1);
    this.tweens.add({
      targets: this.mapNameText,
      alpha: 0,
      delay: 2000,
      duration: 500,
    });
  }

  // HUD
  private coordText!: Phaser.GameObjects.Text;
  private partyText!: Phaser.GameObjects.Text;

  private createHUD(): void {
    this.coordText = this.add.text(4, GAME_HEIGHT - 14, '', {
      fontSize: '8px',
      color: '#ffffff88',
      fontFamily: 'monospace',
    })
    .setScrollFactor(0)
    .setDepth(100);

    this.partyText = this.add.text(4, 4, '', {
      fontSize: '8px',
      color: '#ffffffaa',
      fontFamily: 'monospace',
    })
    .setScrollFactor(0)
    .setDepth(100);
  }

  private updateHUD(): void {
    if (this.coordText) {
      this.coordText.setText(
        `${this.mapManager.getMapName()} (${this.player.getTileX()}, ${this.player.getTileY()})`
      );
    }
    if (this.partyText) {
      const state = gameStore.getState();
      const lead = state.party[0];
      if (lead) {
        this.partyText.setText(`${lead.name} Lv${lead.level} HP:${lead.stats.hp}/${lead.stats.maxHp}  [P:Party]`);
      }
    }
  }
}
