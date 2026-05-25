export interface VehicleSprite {
  file: string;
  nativeWidth: number;
  nativeHeight: number;
  rodTipX: number;
  rodTipY: number;
}

export interface StorageUpgrade {
  level: number;
  kgBonus: number;
  cost: number;
  reqLevel?: number;
}

export interface RodUpgrade {
  level: number;
  swingBonus: number;
  castBonus: number;
  returnBonus: number;
  depthBonus: number;
  attemptsBonus: number;
  coralBonus: number;
  kelpReduction: number;
  cost: number;
  reqLevel?: number;
}

export interface VehicleData {
  id: string;
  tier: number;
  name: string;
  captain: string;
  file: string;
  unlockCost: number;
  minLevel: number;
  base: {
    storage: number;
    swingSpeed: number;
    castSpeed: number;
    returnSpeed: number;
    hookDepth: number;
    castAttempts: number;
    coralProtection: number;
    kelpDuration: number;
    special?: string;
  };
  storageUpgrades: StorageUpgrade[];
  rodUpgrades: RodUpgrade[];
  sprite: VehicleSprite;
}

export const MAX_UPGRADE_VISUAL_LEVEL = 5;

const ROD_BONUSES = [
  { swingBonus: 0.002, castBonus: 0.12, returnBonus: 0.10, depthBonus: 5, attemptsBonus: 0, coralBonus: 10, kelpReduction: 0.15 },
  { swingBonus: 0.003, castBonus: 0.18, returnBonus: 0.16, depthBonus: 7, attemptsBonus: 1, coralBonus: 15, kelpReduction: 0.20 },
  { swingBonus: 0.004, castBonus: 0.24, returnBonus: 0.22, depthBonus: 9, attemptsBonus: 1, coralBonus: 20, kelpReduction: 0.25 },
  { swingBonus: 0.005, castBonus: 0.30, returnBonus: 0.28, depthBonus: 10, attemptsBonus: 1, coralBonus: 25, kelpReduction: 0.30 },
  { swingBonus: 0.006, castBonus: 0.36, returnBonus: 0.34, depthBonus: 11, attemptsBonus: 1, coralBonus: 30, kelpReduction: 0.35 },
] as const;

const STORAGE_REQS = [undefined, 6, 16, 31, 51] as const;
const ROD_REQS = [undefined, 11, 21, 41, 61] as const;

const STORAGE_COSTS: Record<"t2" | "t5" | "t7", number[]> = {
  t2: [180, 450, 1125, 2800, 7000],
  t5: [900, 2250, 5625, 14000, 35000],
  t7: [2500, 6250, 15625, 39000, 97500],
};

const ROD_COSTS: Record<"t2" | "t5" | "t7", number[]> = {
  t2: [230, 615, 1650, 4500, 12250],
  t5: [1000, 2750, 7500, 20500, 56000],
  t7: [2750, 7500, 20500, 56000, 153000],
};

function makeStorageUpgrades(
  vehicleId: "t2" | "t5" | "t7",
  kgBonuses: number[],
) {
  return kgBonuses.map((kgBonus, index) => ({
    level: index + 1,
    kgBonus,
    cost: STORAGE_COSTS[vehicleId][index],
    reqLevel: STORAGE_REQS[index],
  }));
}

function makeRodUpgrades(vehicleId: "t2" | "t5" | "t7") {
  return ROD_COSTS[vehicleId].map((cost, index) => ({
    level: index + 1,
    ...ROD_BONUSES[index],
    cost,
    reqLevel: ROD_REQS[index],
  }));
}

export const VEHICLES: VehicleData[] = [
  {
    id: "t2",
    tier: 2,
    name: "The Painted Skiff",
    captain: "Daring Danny",
    file: "the_painted_skiff.png",
    unlockCost: 800,
    minLevel: 1,
    base: {
      storage: 32,
      swingSpeed: 0.009,
      castSpeed: 0.5,
      returnSpeed: 0.45,
      hookDepth: 56,
      castAttempts: 1,
      coralProtection: 0,
      kelpDuration: 1.6,
      special: "kelpDuration baseline -0.2s",
    },
    storageUpgrades: makeStorageUpgrades("t2", [10, 16, 22, 28, 36]),
    rodUpgrades: makeRodUpgrades("t2"),
    sprite: {
      file: "the_painted_skiff.png",
      nativeWidth: 855,
      nativeHeight: 710,
      rodTipX: 543,
      rodTipY: 2,
    },
  },
  {
    id: "t5",
    tier: 5,
    name: "The Speedster",
    captain: "Turbo Trev",
    file: "the_speedster.png",
    unlockCost: 9000,
    minLevel: 16,
    base: {
      storage: 78,
      swingSpeed: 0.017,
      castSpeed: 0.9,
      returnSpeed: 0.82,
      hookDepth: 76,
      castAttempts: 3,
      coralProtection: 25,
      kelpDuration: 1,
      special: "swingSpeed +10% bonus",
    },
    storageUpgrades: makeStorageUpgrades("t5", [18, 28, 38, 50, 64]),
    rodUpgrades: makeRodUpgrades("t5"),
    sprite: {
      file: "the_speedster.png",
      nativeWidth: 1338,
      nativeHeight: 718,
      rodTipX: 1338 * 0.67,
      rodTipY: 718 * 0.15,
    },
  },
  {
    id: "t7",
    tier: 7,
    name: "The Captain's Vessel",
    captain: "Captain Theo",
    file: "the_captains_vessel.png",
    unlockCost: 27000,
    minLevel: 31,
    base: {
      storage: 118,
      swingSpeed: 0.021,
      castSpeed: 1.16,
      returnSpeed: 1.08,
      hookDepth: 87,
      castAttempts: 4,
      coralProtection: 45,
      kelpDuration: 0.7,
      special: "King Fish visual weight display shows -5 kg (UI only)",
    },
    storageUpgrades: makeStorageUpgrades("t7", [26, 40, 54, 70, 92]),
    rodUpgrades: makeRodUpgrades("t7"),
    sprite: {
      file: "the_captains_vessel.png",
      nativeWidth: 1128,
      nativeHeight: 846,
      rodTipX: 1128 * 0.045,
      rodTipY: 846 * 0.025,
    },
  },
];

export function getDerivedUpgradeLevel(levelFlags: Array<number | boolean>) {
  return Math.min(
    MAX_UPGRADE_VISUAL_LEVEL,
    Math.max(1, levelFlags.filter(Boolean).length + 1),
  );
}

export function getEffectiveStats(vehicle: VehicleData, stoLevels: number[], rodLevels: number[]) {
  let storage = vehicle.base.storage;
  for (let i = 0; i < stoLevels.length; i += 1) {
    if (stoLevels[i]) {
      storage += vehicle.storageUpgrades[i].kgBonus;
    }
  }

  let swingSpeed = vehicle.base.swingSpeed;
  let castSpeed = vehicle.base.castSpeed;
  let returnSpeed = vehicle.base.returnSpeed;
  let hookDepth = vehicle.base.hookDepth;
  let castAttempts = vehicle.base.castAttempts;
  let coralProtection = vehicle.base.coralProtection;
  let kelpDuration = vehicle.base.kelpDuration;

  for (let i = 0; i < rodLevels.length; i += 1) {
    if (rodLevels[i]) {
      const upgrade = vehicle.rodUpgrades[i];
      swingSpeed += upgrade.swingBonus;
      castSpeed += upgrade.castBonus;
      returnSpeed += upgrade.returnBonus;
      hookDepth += upgrade.depthBonus;
      castAttempts += upgrade.attemptsBonus;
      coralProtection += upgrade.coralBonus;
      kelpDuration -= upgrade.kelpReduction;
    }
  }

  return {
    storage,
    swingSpeed,
    castSpeed,
    returnSpeed,
    hookDepth: Math.min(100, hookDepth),
    castAttempts,
    coralProtection: Math.min(100, coralProtection),
    kelpDuration: Math.max(0, kelpDuration),
  };
}

export function getRodTipOnCanvas(
  vehicle: VehicleData,
  boatDrawX: number,
  boatDrawY: number,
  displayWidth: number,
) {
  const scale = displayWidth / vehicle.sprite.nativeWidth;
  return {
    x: boatDrawX + vehicle.sprite.rodTipX * scale,
    y: boatDrawY + vehicle.sprite.rodTipY * scale,
  };
}
