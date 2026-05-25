export type FishClass =
  | "bubble"
  | "sakura"
  | "zap"
  | "candy"
  | "moon"
  | "lava"
  | "crystal"
  | "leaf"
  | "tide"
  | "mushroom"
  | "king"
  | "galaxy"
  | "coral"
  | "sea_kelp"
  | "sea_kelp_horizontal"
  | "sea_rock"
  | "sea_rock_large"
  | "gold_doubloon"
  | "whirlpool"
  | "sunken_boat"
  | "shark_skeleton"
  | "env_bubbles"
  | "anchor"
  | "shell";

export type CurseType =
  | "none"
  | "heavy_waters"
  | "fast_current"
  | "blind_spot"
  | "reverse_current"
  | "double_damage"
  | "economic_crisis"
  | "countdown"
  | "skeleton_army"
  | "fish_escape"
  | "time_bomb"
  | "dark_matter"
  | "chain_reaction"
  | "invisible_fish"
  | "reverse_market"
  | "random_loop"
  | "reverse_weight"
  | "random_curse"
  | "combo_1"
  | "combo_2"
  | "combo_3"
  | "final_1"
  | "final_2"
  | "final_3"
  | "one_chance";

export interface InventoryItem {
  id: string;
  type: FishClass;
  name: string;
  value: number;
  transferValue?: number;
  weight: number;
}

export interface Entity {
  id: number;
  type: FishClass;
  name: string;
  x: number;
  y: number;
  speed: number;
  value: number;
  weight: number;
  color: string;
  radius: number;
  direction: 1 | -1;
  startY?: number;
  animationOffset?: number;
  fleeVelocityX?: number;
  fleeVelocityY?: number;
  kingSpeedBoostMs?: number;
}

export interface Hook {
  angle: number;
  length: number;
  state:
    | "idle"
    | "shooting"
    | "retracting"
    | "whirlpool"
    | "snagged"
    | "harpoon"
    | "harpoon_retracting"
    | "tnt"
    | "net"
    | "aiming"
    | "tnt_aiming";
  direction: 1 | -1;
  x: number;
  y: number;
  caughtEntity: Entity | null;
  caughtEntities: Entity[];
  targetX?: number;
  targetY?: number;
  tipX?: number;
  tipY?: number;
}

export interface GameState {
  score: number;
  startLevel: number;
  level: number;
  region: number;
  fuelCost: number;
  timeRemaining: number;
  isPlaying: boolean;
  weather: "sunny" | "cloudy" | "rainy" | "stormy" | "magic";
  hook: Hook;
  fishes: Entity[];
  inventory: InventoryItem[];
  upgrades: {
    rodLevel: number;
    hookSpriteLevel?: number;
    boatLevel: number;
    hasFuel: boolean;
    storageCapacity: number;
    swingSpeed: number;
    castSpeed: number;
    returnSpeed: number;
    hookDepth: number;
    castAttempts: number;
    coralProtection: number;
    kelpDuration: number;
  };
  currentStorage: number;
  storageReliefWeight: number;
  hookAttempts: number;
  maxHookAttempts: number;
  hookSpeedBoostMs: number;
  fishPanicMs: number;
  buoyancyOffset: number;
  buoyancyOffsetMs: number;
  weightDisplayOffset: number;
  weightDisplayOffsetMs: number;
  anchorSnagMs: number;
  hookBrokenMs: number;
  valueMultiplier: number;
  leafBonusStacks: number;
  candyBonusStacks: number;
  zapShockMs: number;
  moonSlowMs: number;
  lavaBurnMs: number;
  activeCurse: CurseType;
  curseTimerMs: number;
  isPaused: boolean;
  isTimeFrozen: boolean;
  boatX: number;
  shakeX: number;
  boatBob: number;
  hookX: number;
  hookY: number;
  hookRotation: number;
  entities: Entity[];
  coins: number;
  boosters: {
    speed: boolean;
    lucky: boolean;
    value: boolean;
    harpoon: number;
    net: number;
    tnt: number;
    anchor: number;
  };
  activeBooster: "harpoon" | "net" | "tnt" | "anchor" | null;
  anchorEffectTimerMs: number;
  startTimerMs: number;
  currentCombo: number;
}

type ObjectConfig = {
  names: string[];
  colors: string[];
  speedMultiplier: number;
  weightMultiplier: number;
  value: number;
  radius: number;
  aspectRatio: number;
  isObstacle?: boolean;
};

export const OBJECT_MATRIX: Record<FishClass, ObjectConfig> = {
  bubble: { names: ["Bubble Fish"], colors: ["#E8F4FD"], speedMultiplier: 1.2, weightMultiplier: 2, value: 8, radius: 20, aspectRatio: 1.4 },
  sakura: { names: ["Sakura Fish"], colors: ["#FDF0F5"], speedMultiplier: 1.5, weightMultiplier: 3, value: 12, radius: 22, aspectRatio: 1.6 },
  zap: { names: ["Zap Fish"], colors: ["#FFE066"], speedMultiplier: 3.5, weightMultiplier: 4, value: 22, radius: 24, aspectRatio: 1.5 },
  candy: { names: ["Candy Fish"], colors: ["#FFC0CB"], speedMultiplier: 1.8, weightMultiplier: 5, value: 30, radius: 23, aspectRatio: 1.4 },
  moon: { names: ["Moon Fish"], colors: ["#DDE6FF"], speedMultiplier: 0.8, weightMultiplier: 8, value: 55, radius: 24, aspectRatio: 1.2 },
  lava: { names: ["Lava Fish"], colors: ["#FF6B3D"], speedMultiplier: 2.0, weightMultiplier: 12, value: 80, radius: 24, aspectRatio: 1.5 },
  crystal: { names: ["Crystal Fish"], colors: ["#C9B6FF"], speedMultiplier: 2.2, weightMultiplier: 18, value: 240, radius: 24, aspectRatio: 1.3 },
  leaf: { names: ["Leaf Fish"], colors: ["#FFA94D"], speedMultiplier: 0.6, weightMultiplier: 4, value: 75, radius: 22, aspectRatio: 1.7 },
  tide: { names: ["Tide Fish"], colors: ["#74C0FC"], speedMultiplier: 3.8, weightMultiplier: 9, value: 110, radius: 23, aspectRatio: 1.6 },
  mushroom: { names: ["Mushroom Fish"], colors: ["#E85D75"], speedMultiplier: 1.5, weightMultiplier: 15, value: 520, radius: 23, aspectRatio: 1.1 },
  king: { names: ["King Fish"], colors: ["#F3C969"], speedMultiplier: 5.5, weightMultiplier: 35, value: 900, radius: 26, aspectRatio: 1.8 },
  galaxy: { names: ["Galaxy Fish"], colors: ["#7C5CFA"], speedMultiplier: 4.5, weightMultiplier: 7, value: 380, radius: 24, aspectRatio: 1.5 },
  coral: { names: ["Coral Reef"], colors: ["#FF7AA2"], speedMultiplier: 0, weightMultiplier: 999, value: 0, radius: 30, aspectRatio: 1.3, isObstacle: true },
  sea_kelp: { names: ["Sea Kelp"], colors: ["#2F9E44"], speedMultiplier: 0, weightMultiplier: 999, value: 0, radius: 28, aspectRatio: 0.9, isObstacle: true },
  sea_kelp_horizontal: { names: ["Sea Kelp"], colors: ["#2F9E44"], speedMultiplier: 0, weightMultiplier: 999, value: 0, radius: 30, aspectRatio: 1.8, isObstacle: true },
  sea_rock: { names: ["Sea Rock"], colors: ["#868E96"], speedMultiplier: 0, weightMultiplier: 999, value: 0, radius: 22, aspectRatio: 1.15, isObstacle: true },
  sea_rock_large: { names: ["Large Sea Rock"], colors: ["#6C757D"], speedMultiplier: 0, weightMultiplier: 999, value: 0, radius: 36, aspectRatio: 1.3, isObstacle: true },
  gold_doubloon: { names: ["Gold Doubloon"], colors: ["#FFD43B"], speedMultiplier: 0.7, weightMultiplier: 1, value: 140, radius: 20, aspectRatio: 1, isObstacle: true },
  whirlpool: { names: ["Whirlpool"], colors: ["#74C0FC"], speedMultiplier: 0, weightMultiplier: 999, value: 0, radius: 40, aspectRatio: 1, isObstacle: true },
  sunken_boat: { names: ["Sunken Boat"], colors: ["#8D6E63"], speedMultiplier: 0.55, weightMultiplier: 999, value: 65, radius: 38, aspectRatio: 1.9, isObstacle: true },
  shark_skeleton: { names: ["Shark Skeleton"], colors: ["#F8F9FA"], speedMultiplier: 1.1, weightMultiplier: 999, value: 0, radius: 34, aspectRatio: 2.1, isObstacle: true },
  env_bubbles: { names: ["Bubbles"], colors: ["#F0F9FF"], speedMultiplier: 0.4, weightMultiplier: 0, value: 0, radius: 8, aspectRatio: 1 },
  anchor: { names: ["Rusty Anchor"], colors: ["#ADB5BD"], speedMultiplier: 0.8, weightMultiplier: 999, value: 0, radius: 28, aspectRatio: 1.1, isObstacle: true },
  shell: { names: ["Sea Shell"], colors: ["#FFD8A8"], speedMultiplier: 0.8, weightMultiplier: 1, value: 30, radius: 18, aspectRatio: 1.1, isObstacle: true },
};
