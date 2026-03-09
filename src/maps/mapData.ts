// Tile indices matching the generated tileset:
// 0=grass, 1=path, 2=water, 3=wall, 4=tall-grass, 5=floor, 6=door, 7=void

export interface MapDef {
  name: string;
  width: number;  // in tiles
  height: number; // in tiles
  ground: number[];
  collision: number[]; // 0 = passable, 1 = blocked
  encounterZones: number[]; // 0 = none, 1 = wild encounters possible
  playerStart: { x: number; y: number };
  exits: MapExit[];
}

export interface MapExit {
  x: number;
  y: number;
  targetMap: string;
  targetX: number;
  targetY: number;
}

export const MAPS: Record<string, MapDef> = {
  'starter-town': {
    name: 'Breeze Town',
    width: 20,
    height: 15,
    ground: generateStarterTown(),
    collision: generateStarterTownCollision(),
    encounterZones: generateStarterTownEncounters(),
    playerStart: { x: 10, y: 8 },
    exits: [
      { x: 19, y: 7, targetMap: 'route-1', targetX: 1, targetY: 7 },
      { x: 19, y: 8, targetMap: 'route-1', targetX: 1, targetY: 8 },
    ],
  },
  'route-1': {
    name: 'Route 1',
    width: 30,
    height: 15,
    ground: generateRoute1(),
    collision: generateRoute1Collision(),
    encounterZones: generateRoute1Encounters(),
    playerStart: { x: 1, y: 8 },
    exits: [
      { x: 0, y: 7, targetMap: 'starter-town', targetX: 18, targetY: 7 },
      { x: 0, y: 8, targetMap: 'starter-town', targetX: 18, targetY: 8 },
    ],
  },
};

function generateStarterTown(): number[] {
  const w = 20, h = 15;
  const map = new Array(w * h).fill(0); // all grass

  // Border walls (top/bottom)
  for (let x = 0; x < w; x++) {
    map[x] = 3;               // top row
    map[(h - 1) * w + x] = 3; // bottom row
  }
  // Border walls (left side only - right side is exit to route 1)
  for (let y = 0; y < h; y++) {
    map[y * w] = 3; // left
    if (y < 6 || y > 9) {
      map[y * w + (w - 1)] = 3; // right, except exit
    }
  }

  // Path through town
  for (let x = 3; x < w; x++) {
    map[7 * w + x] = 1;
    map[8 * w + x] = 1;
  }

  // Vertical path
  for (let y = 3; y < 12; y++) {
    map[y * w + 10] = 1;
  }

  // Buildings (walls with doors)
  // House 1 (top-left area)
  for (let bx = 3; bx <= 7; bx++) {
    for (let by = 2; by <= 5; by++) {
      map[by * w + bx] = 3;
    }
  }
  map[5 * w + 5] = 6; // door

  // Lab (top-right area)
  for (let bx = 13; bx <= 18; bx++) {
    for (let by = 2; by <= 5; by++) {
      map[by * w + bx] = 3;
    }
  }
  map[5 * w + 15] = 6; // door

  // Water pond (bottom area)
  for (let bx = 3; bx <= 6; bx++) {
    for (let by = 10; by <= 12; by++) {
      map[by * w + bx] = 2;
    }
  }

  return map;
}

function collisionFromGround(ground: number[]): number[] {
  return ground.map((tile) => {
    if (tile === 3 || tile === 2 || tile === 7) return 1; // wall, water, void = blocked
    return 0;
  });
}

function generateStarterTownCollision(): number[] {
  return collisionFromGround(generateStarterTown());
}

function generateStarterTownEncounters(): number[] {
  const w = 20, h = 15;
  return new Array(w * h).fill(0); // no encounters in town
}

function generateRoute1(): number[] {
  const w = 30, h = 15;
  const map = new Array(w * h).fill(0); // all grass

  // Border
  for (let x = 0; x < w; x++) {
    map[x] = 3;
    map[(h - 1) * w + x] = 3;
  }
  // Left side open (exit to town), right side wall
  for (let y = 0; y < h; y++) {
    if (y < 6 || y > 9) {
      map[y * w] = 3;
    }
    map[y * w + (w - 1)] = 3;
  }

  // Path
  for (let x = 0; x < w; x++) {
    map[7 * w + x] = 1;
    map[8 * w + x] = 1;
  }

  // Tall grass patches (encounter zones)
  // Patch 1
  for (let x = 5; x <= 10; x++) {
    for (let y = 3; y <= 5; y++) {
      map[y * w + x] = 4;
    }
  }
  // Patch 2
  for (let x = 14; x <= 20; x++) {
    for (let y = 9; y <= 12; y++) {
      map[y * w + x] = 4;
    }
  }
  // Patch 3
  for (let x = 23; x <= 27; x++) {
    for (let y = 3; y <= 6; y++) {
      map[y * w + x] = 4;
    }
  }

  // Some trees/rocks
  map[4 * w + 12] = 3;
  map[5 * w + 12] = 3;
  map[10 * w + 22] = 3;
  map[11 * w + 22] = 3;
  map[3 * w + 22] = 3;

  return map;
}

function generateRoute1Collision(): number[] {
  return collisionFromGround(generateRoute1());
}

function generateRoute1Encounters(): number[] {
  const ground = generateRoute1();
  return ground.map((tile) => (tile === 4 ? 1 : 0));
}

