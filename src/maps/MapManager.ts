import Phaser from 'phaser';
import { TILE_SIZE } from '../config/constants';
import { MAPS, MapDef } from './mapData';

export class MapManager {
  private scene: Phaser.Scene;
  private tilemap: Phaser.Tilemaps.Tilemap | null = null;
  private groundLayer: Phaser.Tilemaps.TilemapLayer | null = null;
  private collisionLayer: number[] = [];
  private encounterLayer: number[] = [];
  private currentMap: MapDef | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  loadMap(mapName: string): void {
    const mapDef = MAPS[mapName];
    if (!mapDef) {
      console.error(`Map not found: ${mapName}`);
      return;
    }

    this.currentMap = mapDef;
    this.collisionLayer = mapDef.collision;
    this.encounterLayer = mapDef.encounterZones;

    // Clean up old tilemap
    if (this.tilemap) {
      this.tilemap.destroy();
    }

    // Create tilemap from data
    this.tilemap = this.scene.make.tilemap({
      data: this.arrayToGrid(mapDef.ground, mapDef.width, mapDef.height),
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
    });

    const tileset = this.tilemap.addTilesetImage(
      'tileset',
      'tileset',
      TILE_SIZE,
      TILE_SIZE,
      0,
      0
    );

    if (!tileset) {
      console.error('Failed to add tileset');
      return;
    }

    this.groundLayer = this.tilemap.createLayer(0, tileset, 0, 0);
    if (this.groundLayer) {
      this.groundLayer.setDepth(0);
    }
  }

  getCollision(tileX: number, tileY: number): boolean {
    if (!this.currentMap) return true;
    if (tileX < 0 || tileX >= this.currentMap.width ||
        tileY < 0 || tileY >= this.currentMap.height) {
      return true; // out of bounds = blocked
    }
    return this.collisionLayer[tileY * this.currentMap.width + tileX] === 1;
  }

  isEncounterZone(tileX: number, tileY: number): boolean {
    if (!this.currentMap) return false;
    if (tileX < 0 || tileX >= this.currentMap.width ||
        tileY < 0 || tileY >= this.currentMap.height) {
      return false;
    }
    return this.encounterLayer[tileY * this.currentMap.width + tileX] === 1;
  }

  checkExit(tileX: number, tileY: number): { targetMap: string; targetX: number; targetY: number } | null {
    if (!this.currentMap) return null;
    for (const exit of this.currentMap.exits) {
      if (exit.x === tileX && exit.y === tileY) {
        return {
          targetMap: exit.targetMap,
          targetX: exit.targetX,
          targetY: exit.targetY,
        };
      }
    }
    return null;
  }

  getMapName(): string {
    return this.currentMap?.name ?? '';
  }

  getMapWidth(): number {
    return (this.currentMap?.width ?? 0) * TILE_SIZE;
  }

  getMapHeight(): number {
    return (this.currentMap?.height ?? 0) * TILE_SIZE;
  }

  getCurrentMapDef(): MapDef | null {
    return this.currentMap;
  }

  private arrayToGrid(flat: number[], width: number, height: number): number[][] {
    const grid: number[][] = [];
    for (let y = 0; y < height; y++) {
      const row: number[] = [];
      for (let x = 0; x < width; x++) {
        row.push(flat[y * width + x]);
      }
      grid.push(row);
    }
    return grid;
  }
}
