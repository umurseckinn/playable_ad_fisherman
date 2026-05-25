import type { CurseType, FishClass } from "./playableTypes";

export type PlayableLevelConfig = {
  duration: number;
  region: number;
  fuelCost: number;
  storageCapacity?: number;
  seaColor: string;
  skyColor: { top: string; bottom: string };
  weatherWeights: Record<string, number>;
  fish: FishClass[];
  obstacles: { sea_kelp: number; sea_rock: number; coral: number; anchor: number };
  dynamic: FishClass[];
  curse?: CurseType;
};

export const PLAYABLE_LEVEL_NAME = "Level 5";

export const PLAYABLE_LEVEL_CONFIG: Record<number, PlayableLevelConfig> = {
  5: {
    duration: 49,
    region: 1,
    fuelCost: 98,
    storageCapacity: 10,
    seaColor: "#29B6F6",
    skyColor: {
      top: "#87CEEB",
      bottom: "#E0F7FA",
    },
    weatherWeights: { sunny: 1 },
    fish: ["bubble", "sakura", "zap", "candy"],
    obstacles: { sea_kelp: 1, sea_rock: 1, coral: 0, anchor: 0 },
    dynamic: ["shell", "gold_doubloon"],
  },
};

export const PLAYABLE_BACKGROUND_THEME = {
  // Exact level-5 result from the original DynamicBackgroundManager interpolation.
  skyTop: "#8DADA8",
  skyBottom: "#FEE85F",
  seaTop: "#0A82D1",
  seaBottom: "#05519D",
  rayColor: "rgba(255, 235, 164, 0.168)",
  bubbleColor: "rgba(255, 255, 255, 0.4)",
  causticOpacity: 0.168,
  showGodRays: true,
  particleType: "bubble" as const,
};
