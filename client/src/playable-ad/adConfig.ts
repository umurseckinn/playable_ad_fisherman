import type { FishClass } from "./playableTypes";

export const CTA_TRIGGER_SECONDS = 30;
export const ROD_BROKEN_CTA_DELAY_MS = 500;
export const PLAYABLE_FISH_PAYOUT_MULTIPLIER = 2.5;
export const ROD_UPGRADE_COST_LEVEL_1_TO_2 = 40;
export const ROD_UPGRADE_COST_LEVEL_2_TO_3 = 100;
export const BOAT_UPGRADE_COST_LEVEL_1_TO_2 = 80;
export const BOAT_UPGRADE_COST_LEVEL_2_TO_3 = 200;
export const PLAYABLE_BOAT_LEVEL_TO_ID = {
  1: "t2",
  2: "t5",
  3: "t7",
} as const;
export const PLAYABLE_ROD_VISUAL_LEVELS = {
  1: 1,
  2: 3,
  3: 5,
} as const;
export const PLAYABLE_LEVEL = 5;
export const PLAYABLE_INTRO_TUTORIAL_FISH_ID = -7001;
export const PLAYABLE_INTRO_TUTORIAL_FISH_TYPE = "bubble" as const;
export const PLAYABLE_INTRO_TUTORIAL_FISH_X = 318;
export const PLAYABLE_INTRO_TUTORIAL_FISH_Y = 420;

export const PLAYABLE_FISH_TYPES: FishClass[] = [
  "bubble",
  "sakura",
  "zap",
  "candy",
  "moon",
  "lava",
  "crystal",
  "leaf",
  "tide",
  "mushroom",
];

export const PLAYABLE_FISH_WEIGHT_OVERRIDES: Partial<Record<FishClass, number>> = {
  crystal: 5,
  mushroom: 5,
  lava: 5,
  tide: 5,
  moon: 5,
};

export const PLAYABLE_OBJECT_WEIGHTS: Partial<Record<FishClass, number>> = {
  sea_rock: 1.3,
  sea_rock_large: 0.45,
  sea_kelp: 1.2,
  sea_kelp_horizontal: 0.9,
  shell: 1.1,
  gold_doubloon: 0.16,
  coral: 0,
  anchor: 0,
  sunken_boat: 0,
  shark_skeleton: 0,
  whirlpool: 0,
};
