// ─────────────────────────────────────────────────────────────────────────────
// VEHICLE DATA — from master_prompt.md
// ─────────────────────────────────────────────────────────────────────────────

import { t } from '@/lib/i18n';

export interface VehicleSprite {
  file: string;
  nativeWidth: number;
  nativeHeight: number;
  rodTipX: number;
  rodTipY: number;
}

export interface StorageUpgrade {
  level: number;          // 1–5
  kgBonus: number;
  cost: number;
  reqLevel?: number;      // min player level to unlock
}

export interface RodUpgrade {
  level: number;          // 1–5
  swingBonus: number;     // cumulative rad/frame added to base
  castBonus: number;      // multiplier addition (cumulative)
  returnBonus: number;
  depthBonus: number;     // percentage points
  attemptsBonus: number;
  coralBonus: number;     // percentage points
  kelpReduction: number;  // seconds removed
  cost: number;
  reqLevel?: number;
}

export interface VehicleData {
  id: string;
  tier: number;
  name: string;
  captain: string;
  file: string;
  unlockCost: number;     // 0 = always owned
  minLevel: number;
  base: {
    storage: number;
    swingSpeed: number;
    castSpeed: number;
    returnSpeed: number;
    hookDepth: number;    // 0–100 %
    castAttempts: number;
    coralProtection: number; // 0–100 %
    kelpDuration: number; // seconds
    special?: string;
  };
  storageUpgrades: StorageUpgrade[];
  rodUpgrades: RodUpgrade[];
  sprite: VehicleSprite;
}

export const MAX_UPGRADE_VISUAL_LEVEL = 5;

// Rod upgrade bonuses are the SAME per tier level (1-5) for all vehicles
// Cost differs per vehicle.
const ROD_BONUSES = [
  { swingBonus: 0.002, castBonus: 0.12, returnBonus: 0.10, depthBonus: 5,  attemptsBonus: 0, coralBonus: 10, kelpReduction: 0.15 },
  { swingBonus: 0.003, castBonus: 0.18, returnBonus: 0.16, depthBonus: 7,  attemptsBonus: 1, coralBonus: 15, kelpReduction: 0.20 },
  { swingBonus: 0.004, castBonus: 0.24, returnBonus: 0.22, depthBonus: 9,  attemptsBonus: 1, coralBonus: 20, kelpReduction: 0.25 },
  { swingBonus: 0.005, castBonus: 0.30, returnBonus: 0.28, depthBonus: 10, attemptsBonus: 1, coralBonus: 25, kelpReduction: 0.30 },
  { swingBonus: 0.006, castBonus: 0.36, returnBonus: 0.34, depthBonus: 11, attemptsBonus: 1, coralBonus: 30, kelpReduction: 0.35 },
];

const UNLOCK_COSTS: Record<string, number> = {
  t1: 0,
  t2: 800,
  t3: 2000,
  t4: 4500,
  t5: 9000,
  t6: 16000,
  t7: 27000,
  t8: 43000,
  t9: 67000,
  t10: 105000,
};

const STORAGE_COSTS: Record<string, number[]> = {
  t1: [110, 275, 690, 1725, 4300],
  t2: [180, 450, 1125, 2800, 7000],
  t3: [320, 800, 2000, 5000, 12500],
  t4: [550, 1375, 3440, 8600, 21500],
  t5: [900, 2250, 5625, 14000, 35000],
  t6: [1500, 3750, 9375, 23400, 58500],
  t7: [2500, 6250, 15625, 39000, 97500],
  t8: [4100, 10250, 25625, 64000, 160000],
  t9: [6700, 16750, 41875, 104700, 261700],
  t10: [11000, 27500, 68750, 171875, 429700],
};

const ROD_COSTS: Record<string, number[]> = {
  t1: [140, 375, 1000, 2750, 7500],
  t2: [230, 615, 1650, 4500, 12250],
  t3: [380, 1000, 2750, 7500, 20500],
  t4: [620, 1650, 4500, 12250, 33500],
  t5: [1000, 2750, 7500, 20500, 56000],
  t6: [1650, 4500, 12250, 33500, 91500],
  t7: [2750, 7500, 20500, 56000, 153000],
  t8: [4500, 12250, 33500, 91500, 250000],
  t9: [7500, 20500, 56000, 153000, 418000],
  t10: [12250, 33500, 91500, 250000, 685000],
};

function makeStorageUpgrades(vehicleId: string, kgBonuses: number[], reqs: (number | undefined)[]): StorageUpgrade[] {
  const costs = STORAGE_COSTS[vehicleId];
  return kgBonuses.map((kgBonus, i) => ({
    level: i + 1,
    kgBonus,
    cost: costs[i],
    reqLevel: reqs[i],
  }));
}

function makeRodUpgrades(vehicleId: string, reqs: (number | undefined)[]): RodUpgrade[] {
  const costs = ROD_COSTS[vehicleId];
  return costs.map((cost, i) => ({
    level: i + 1,
    ...ROD_BONUSES[i],
    cost,
    reqLevel: reqs[i],
  }));
}

export const VEHICLES: VehicleData[] = [
  // ──────────────────────────────────────────────────────
  // T1 — The Dinghy
  // ──────────────────────────────────────────────────────
  {
    id: 't1',
    tier: 1,
    name: t('vehicles.t1.name', 'The Dinghy'),
    captain: t('vehicles.t1.captain', 'Bobber Bill'),
    file: 'the_dinghy.png',
    unlockCost: UNLOCK_COSTS.t1,
    minLevel: 1,
    base: {
      storage: 22,
      swingSpeed: 0.007,
      castSpeed: 0.40,
      returnSpeed: 0.35,
      hookDepth: 50,
      castAttempts: 1,
      coralProtection: 0,
      kelpDuration: 1.8,
    },
    storageUpgrades: makeStorageUpgrades('t1', [8, 13, 18, 24, 32], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t1', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_dinghy.png', nativeWidth: 981,  nativeHeight: 680,  rodTipX: 571,  rodTipY: 2 },
  },

  // ──────────────────────────────────────────────────────
  // T2 — The Painted Skiff
  // ──────────────────────────────────────────────────────
  {
    id: 't2',
    tier: 2,
    name: t('vehicles.t2.name', 'The Painted Skiff'),
    captain: t('vehicles.t2.captain', 'Daring Danny'),
    file: 'the_painted_skiff.png',
    unlockCost: UNLOCK_COSTS.t2,
    minLevel: 1,
    base: {
      storage: 32,
      swingSpeed: 0.009,
      castSpeed: 0.50,
      returnSpeed: 0.45,
      hookDepth: 56,
      castAttempts: 1,
      coralProtection: 0,
      kelpDuration: 1.6,
      special: 'kelpDuration baseline -0.2s',
    },
    storageUpgrades: makeStorageUpgrades('t2', [10, 16, 22, 28, 36], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t2', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_painted_skiff.png', nativeWidth: 855,  nativeHeight: 710,  rodTipX: 543,  rodTipY: 2 },
  },

  // ──────────────────────────────────────────────────────
  // T3 — The Fiberglass
  // ──────────────────────────────────────────────────────
  {
    id: 't3',
    tier: 3,
    name: t('vehicles.t3.name', 'The Fiberglass'),
    captain: t('vehicles.t3.captain', 'Expert Eddie'),
    file: 'the_fiberglass.png',
    unlockCost: UNLOCK_COSTS.t3,
    minLevel: 6,
    base: {
      storage: 45,
      swingSpeed: 0.011,
      castSpeed: 0.62,
      returnSpeed: 0.55,
      hookDepth: 63,
      castAttempts: 2,
      coralProtection: 15,
      kelpDuration: 1.4,
    },
    storageUpgrades: makeStorageUpgrades('t3', [13, 20, 27, 34, 43], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t3', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_fiberglass.png', nativeWidth: 1047, nativeHeight: 726,  rodTipX: 1047 * 0.68,  rodTipY: 726 * 0.12 },
  },

  // ──────────────────────────────────────────────────────
  // T4 — The Motor Cruiser
  // ──────────────────────────────────────────────────────
  {
    id: 't4',
    tier: 4,
    name: t('vehicles.t4.name', 'The Motor Cruiser'),
    captain: t('vehicles.t4.captain', 'Captain Ken'),
    file: 'the_motor_cruiser.png',
    unlockCost: UNLOCK_COSTS.t4,
    minLevel: 11,
    base: {
      storage: 62,
      swingSpeed: 0.014,
      castSpeed: 0.76,
      returnSpeed: 0.68,
      hookDepth: 70,
      castAttempts: 2,
      coralProtection: 20,
      kelpDuration: 1.2,
      special: 'returnSpeed +20% bonus on top of base',
    },
    storageUpgrades: makeStorageUpgrades('t4', [16, 24, 32, 42, 54], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t4', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_motor_cruiser.png', nativeWidth: 1086, nativeHeight: 810,  rodTipX: 20,   rodTipY: 2 },
  },

  // ──────────────────────────────────────────────────────
  // T5 — The Speedster
  // ──────────────────────────────────────────────────────
  {
    id: 't5',
    tier: 5,
    name: t('vehicles.t5.name', 'The Speedster'),
    captain: t('vehicles.t5.captain', 'Turbo Trev'),
    file: 'the_speedster.png',
    unlockCost: UNLOCK_COSTS.t5,
    minLevel: 16,
    base: {
      storage: 78,
      swingSpeed: 0.017,
      castSpeed: 0.90,
      returnSpeed: 0.82,
      hookDepth: 76,
      castAttempts: 3,
      coralProtection: 25,
      kelpDuration: 1.0,
      special: 'swingSpeed +10% bonus',
    },
    storageUpgrades: makeStorageUpgrades('t5', [18, 28, 38, 50, 64], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t5', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_speedster.png', nativeWidth: 1338, nativeHeight: 718,  rodTipX: 1338 * 0.67,  rodTipY: 718 * 0.15 },
  },

  // ──────────────────────────────────────────────────────
  // T6 — The Trawler
  // ──────────────────────────────────────────────────────
  {
    id: 't6',
    tier: 6,
    name: t('vehicles.t6.name', 'The Trawler'),
    captain: t('vehicles.t6.captain', 'Seafarer Sam'),
    file: 'the_trawler.png',
    unlockCost: UNLOCK_COSTS.t6,
    minLevel: 21,
    base: {
      storage: 96,
      swingSpeed: 0.019,
      castSpeed: 1.02,
      returnSpeed: 0.94,
      hookDepth: 82,
      castAttempts: 3,
      coralProtection: 35,
      kelpDuration: 0.85,
      special: 'skeleton cash penalty -25%',
    },
    storageUpgrades: makeStorageUpgrades('t6', [22, 34, 46, 60, 78], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t6', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_trawler.png', nativeWidth: 1083, nativeHeight: 810,  rodTipX: 22,   rodTipY: 2 },
  },

  // ──────────────────────────────────────────────────────
  // T7 — The Captain's Vessel
  // ──────────────────────────────────────────────────────
  {
    id: 't7',
    tier: 7,
    name: t('vehicles.t7.name', "The Captain's Vessel"),
    captain: t('vehicles.t7.captain', 'Captain Theo'),
    file: 'the_captains_vessel.png',
    unlockCost: UNLOCK_COSTS.t7,
    minLevel: 31,
    base: {
      storage: 118,
      swingSpeed: 0.021,
      castSpeed: 1.16,
      returnSpeed: 1.08,
      hookDepth: 87,
      castAttempts: 4,
      coralProtection: 45,
      kelpDuration: 0.70,
      special: 'King Fish visual weight display shows -5 kg (UI only)',
    },
    storageUpgrades: makeStorageUpgrades('t7', [26, 40, 54, 70, 92], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t7', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_captains_vessel.png', nativeWidth: 1128, nativeHeight: 846,  rodTipX: 1128 * 0.045,  rodTipY: 846 * 0.025 },
  },

  // ──────────────────────────────────────────────────────
  // T8 — The Research Vessel
  // ──────────────────────────────────────────────────────
  {
    id: 't8',
    tier: 8,
    name: t('vehicles.t8.name', 'The Research Vessel'),
    captain: t('vehicles.t8.captain', 'Professor Pippa'),
    file: 'the_research_vessel.png',
    unlockCost: UNLOCK_COSTS.t8,
    minLevel: 41,
    base: {
      storage: 144,
      swingSpeed: 0.023,
      castSpeed: 1.30,
      returnSpeed: 1.22,
      hookDepth: 91,
      castAttempts: 4,
      coralProtection: 55,
      kelpDuration: 0.55,
      special: 'Radar booster duration ×2',
    },
    storageUpgrades: makeStorageUpgrades('t8', [30, 48, 64, 84, 110], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t8', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_research_vessel.png', nativeWidth: 1248, nativeHeight: 740,  rodTipX: 1248 * 0.06,  rodTipY: 740 * 0.22 },
  },

  // ──────────────────────────────────────────────────────
  // T9 — The Corsair
  // ──────────────────────────────────────────────────────
  {
    id: 't9',
    tier: 9,
    name: t('vehicles.t9.name', 'The Corsair'),
    captain: t('vehicles.t9.captain', 'Black Cam'),
    file: 'the_corsair.png',
    unlockCost: UNLOCK_COSTS.t9,
    minLevel: 61,
    base: {
      storage: 168,
      swingSpeed: 0.025,
      castSpeed: 1.44,
      returnSpeed: 1.36,
      hookDepth: 94,
      castAttempts: 5,
      coralProtection: 65,
      kelpDuration: 0.40,
      special: 'Sunken Boat curse scenario (5%) always gives positive outcome',
    },
    storageUpgrades: makeStorageUpgrades('t9', [34, 54, 72, 94, 122], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t9', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_corsair.png', nativeWidth: 1536, nativeHeight: 1024, rodTipX: 1418, rodTipY: 27 },
  },

  // ──────────────────────────────────────────────────────
  // T10 — The Legend
  // ──────────────────────────────────────────────────────
  {
    id: 't10',
    tier: 10,
    name: t('vehicles.t10.name', 'The Legend'),
    captain: t('vehicles.t10.captain', 'The Legendary Fisher'),
    file: 'the_legend.png',
    unlockCost: UNLOCK_COSTS.t10,
    minLevel: 81,
    base: {
      storage: 200,
      swingSpeed: 0.028,
      castSpeed: 1.60,
      returnSpeed: 1.52,
      hookDepth: 97,
      castAttempts: 5,
      coralProtection: 75,
      kelpDuration: 0.25,
      special: 'Golden Levels fish value multiplier ×2.5 instead of ×1.5',
    },
    storageUpgrades: makeStorageUpgrades('t10', [38, 60, 80, 104, 136], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t10', [undefined, 11, 21, 41, 61]),
    sprite: { file: 'the_legend.png', nativeWidth: 1536, nativeHeight: 1024, rodTipX: 1402, rodTipY: 33 },
  },
];

export function getDerivedUpgradeLevel(levelFlags: Array<number | boolean>) {
  return Math.min(
    MAX_UPGRADE_VISUAL_LEVEL,
    Math.max(1, levelFlags.filter(Boolean).length + 1),
  );
}

/** Get effective stats for a vehicle factoring in purchased upgrades */
export function getEffectiveStats(vehicle: VehicleData, stoLevels: number[], rodLevels: number[]) {
  let storage = vehicle.base.storage;
  for (let i = 0; i < stoLevels.length; i++) {
    if (stoLevels[i]) {
      storage += vehicle.storageUpgrades[i].kgBonus;
    }
  }

  let swingSpeed    = vehicle.base.swingSpeed;
  let castSpeed     = vehicle.base.castSpeed;
  let returnSpeed   = vehicle.base.returnSpeed;
  let hookDepth     = vehicle.base.hookDepth;
  let castAttempts  = vehicle.base.castAttempts;
  let coralProt     = vehicle.base.coralProtection;
  let kelpDuration  = vehicle.base.kelpDuration;

  for (let i = 0; i < rodLevels.length; i++) {
    if (rodLevels[i]) {
      const u = vehicle.rodUpgrades[i];
      swingSpeed   += u.swingBonus;
      castSpeed    += u.castBonus;
      returnSpeed  += u.returnBonus;
      hookDepth    += u.depthBonus;
      castAttempts += u.attemptsBonus;
      coralProt    += u.coralBonus;
      kelpDuration -= u.kelpReduction;
    }
  }

  // Special vehicle bonuses
  if (vehicle.id === 't4') returnSpeed *= 1.20;
  if (vehicle.id === 't5') swingSpeed  *= 1.10;

  return {
    storage,
    swingSpeed,
    castSpeed,
    returnSpeed,
    hookDepth: Math.min(100, hookDepth),
    castAttempts,
    coralProtection: Math.min(100, coralProt),
    kelpDuration: Math.max(0, kelpDuration),
  };
}

/** Calculate rod tip position on canvas */
export function getRodTipOnCanvas(
  vehicle: VehicleData,
  boatDrawX: number,
  boatDrawY: number,
  displayWidth: number
) {
  const scale = displayWidth / vehicle.sprite.nativeWidth;
  return {
    x: boatDrawX + vehicle.sprite.rodTipX * scale,
    y: boatDrawY + vehicle.sprite.rodTipY * scale,
  };
}
