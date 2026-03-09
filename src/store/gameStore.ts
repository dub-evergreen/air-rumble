import { createStore } from 'zustand/vanilla';

export type PokemonType =
  | 'normal' | 'fire' | 'water' | 'grass' | 'electric'
  | 'ice' | 'fighting' | 'poison' | 'ground' | 'flying'
  | 'psychic' | 'bug' | 'rock' | 'ghost' | 'dragon'
  | 'dark' | 'steel' | 'fairy';

export interface Stats {
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

export interface Move {
  id: string;
  name: string;
  type: PokemonType;
  category: 'physical' | 'special' | 'status';
  power: number;
  accuracy: number;
  pp: number;
  maxPp: number;
}

export interface Pokemon {
  id: string;
  name: string;
  isCustom: boolean;
  level: number;
  xp: number;
  types: [PokemonType, PokemonType?];
  stats: Stats;
  moves: Move[];
  spriteKey: string;
  creatorData?: {
    parts: Record<string, string>;
    aiGenerated: boolean;
  };
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  type: 'pokeball' | 'potion' | 'key';
}

export interface GameState {
  // Player
  playerPosition: { x: number; y: number; map: string };
  playerDirection: 'up' | 'down' | 'left' | 'right';

  // Party
  party: Pokemon[];

  // Inventory
  inventory: InventoryItem[];

  // Progression
  badges: string[];
  flags: Record<string, boolean>;

  // Creator unlock
  hasCreatorUnlock: boolean;
  hasAIGeneratorUnlock: boolean;

  // Actions
  setPlayerPosition: (x: number, y: number, map: string) => void;
  setPlayerDirection: (dir: 'up' | 'down' | 'left' | 'right') => void;
  addPokemonToParty: (pokemon: Pokemon) => void;
  removePokemonFromParty: (id: string) => void;
  addItem: (item: InventoryItem) => void;
  removeItem: (id: string, quantity: number) => void;
  addBadge: (badge: string) => void;
  setFlag: (key: string, value: boolean) => void;
  unlockCreator: () => void;
  unlockAIGenerator: () => void;
}

export const gameStore = createStore<GameState>((set) => ({
  playerPosition: { x: 5, y: 5, map: 'starter-town' },
  playerDirection: 'down',
  party: [],
  inventory: [
    { id: 'pokeball', name: 'Poke Ball', quantity: 5, type: 'pokeball' },
  ],
  badges: [],
  flags: {},
  hasCreatorUnlock: false,
  hasAIGeneratorUnlock: false,

  setPlayerPosition: (x, y, map) =>
    set({ playerPosition: { x, y, map } }),

  setPlayerDirection: (dir) =>
    set({ playerDirection: dir }),

  addPokemonToParty: (pokemon) =>
    set((state) => {
      if (state.party.length >= 6) return state;
      return { party: [...state.party, pokemon] };
    }),

  removePokemonFromParty: (id) =>
    set((state) => ({
      party: state.party.filter((p) => p.id !== id),
    })),

  addItem: (item) =>
    set((state) => {
      const existing = state.inventory.find((i) => i.id === item.id);
      if (existing) {
        return {
          inventory: state.inventory.map((i) =>
            i.id === item.id
              ? { ...i, quantity: i.quantity + item.quantity }
              : i
          ),
        };
      }
      return { inventory: [...state.inventory, item] };
    }),

  removeItem: (id, quantity) =>
    set((state) => ({
      inventory: state.inventory
        .map((i) =>
          i.id === id ? { ...i, quantity: i.quantity - quantity } : i
        )
        .filter((i) => i.quantity > 0),
    })),

  addBadge: (badge) =>
    set((state) => ({
      badges: [...state.badges, badge],
    })),

  setFlag: (key, value) =>
    set((state) => ({
      flags: { ...state.flags, [key]: value },
    })),

  unlockCreator: () => set({ hasCreatorUnlock: true }),
  unlockAIGenerator: () => set({ hasAIGeneratorUnlock: true }),
}));
