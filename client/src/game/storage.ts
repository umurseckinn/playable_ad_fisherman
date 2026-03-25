// ─────────────────────────────────────────────────────────────────────────────
// localStorage persistence layer — from master_prompt.md §6.7
// ─────────────────────────────────────────────────────────────────────────────

import { type FishClass } from "./types";
import { AchievementManager } from "@/managers/AchievementManager";

const K = {
  permanentCoins: 'fj_permanentCoins',
  maxLevelReached: 'fj_maxLevelReached',
  personalBest: 'fj_personalBest',
  activeVehicle: 'fj_activeVehicle',
  selectedStartLevel: 'fj_selectedStartLevel',
  userSelectedStartLevel: 'fj_userSelectedStartLevel',
  userUnlockedLevel: 'fj_userUnlockedLevel',
  adminMode: 'fj_adminMode',
  passCards: 'fj_passCards',
  adFree: 'fj_adFree',
  legacyPremiumExpiry: 'fj_premiumExpiry',
  temporaryPremiumExpiry: 'fj_temporaryPremiumExpiry',
  revenueCatPremiumExpiry: 'fj_revenueCatPremiumExpiry',
  runFullRefill: 'fj_runFullRefill',
  runStorageRefill: 'fj_runStorageRefill',
  runRodRefill: 'fj_runRodRefill',
  runStorageSaves: 'fj_runStorageSaves',
  runRodSaves: 'fj_runRodSaves',
  runAdSaves: 'fj_runAdSaves',
  initialLegalConsentAccepted: 'fj_initialLegalConsentAccepted',
  tutorialCompleted: 'fj_tutorialCompleted',
  level2TutorialCompleted: 'fj_level2TutorialCompleted',
  rodTutorial: 'fj_rodTutorial',
  storageTutorial: 'fj_storageTutorial',
  boatTutorial: 'fj_boatTutorial',
  vehicleOwned: (id: string) => `fj_vehicle_${id}_owned`,
  vehicleSto: (id: string, n: 1 | 2 | 3 | 4 | 5) => `fj_vehicle_${id}_sto_${n}`,
  vehicleRod: (id: string, n: 1 | 2 | 3 | 4 | 5) => `fj_vehicle_${id}_rod_${n}`,
};

const TUTORIAL_CAUGHT_KEY = 'fj_tutorial_caught';
const ADMIN_DISCOVERY_CAUGHT_KEY = 'fj_admin_discovery_caught';
const STREAK_KEY = 'fj_dailyStreak';
const LEGACY_PROFILE_KEYS = [
  'global_boosters',
  'fj_global_boosters',
  'market_tutorial_v10',
  'fj_market_tutorial',
  'selectedLanguage',
  'language',
] as const;

export interface StreakData {
  currentDay: number;
  lastClaimDate: string;
  completed: boolean;
}

const DEFAULT_STREAK_DATA: StreakData = {
  currentDay: 0,
  lastClaimDate: '',
  completed: false,
};

function sanitizeStreakData(data: unknown): StreakData {
  if (!data || typeof data !== 'object') {
    return DEFAULT_STREAK_DATA;
  }

  const parsed = data as Partial<StreakData>;
  const currentDay = Math.min(30, Math.max(0, Math.floor(Number(parsed.currentDay) || 0)));
  const lastClaimDate = typeof parsed.lastClaimDate === 'string' ? parsed.lastClaimDate : '';
  const completed = Boolean(parsed.completed) || currentDay >= 30;

  return {
    currentDay,
    lastClaimDate,
    completed,
  };
}

function getNum(key: string, fallback = 0): number {
  const v = localStorage.getItem(key);
  return v !== null ? Number(v) : fallback;
}
function setNum(key: string, value: number) {
  localStorage.setItem(key, String(value));
}
function getBool(key: string): boolean {
  return localStorage.getItem(key) === 'true';
}
function setBool(key: string, value: boolean) {
  localStorage.setItem(key, value ? 'true' : 'false');
}

let didMigrateLegacyPremiumExpiry = false;

function sanitizeTimestamp(value: number): number {
  return Math.max(0, Math.floor(value));
}

function migrateLegacyPremiumExpiry() {
  if (didMigrateLegacyPremiumExpiry) return;
  didMigrateLegacyPremiumExpiry = true;

  const legacyExpiry = sanitizeTimestamp(getNum(K.legacyPremiumExpiry, 0));
  if (legacyExpiry <= 0) {
    localStorage.removeItem(K.legacyPremiumExpiry);
    return;
  }

  const currentTemporaryExpiry = sanitizeTimestamp(getNum(K.temporaryPremiumExpiry, 0));
  setNum(K.temporaryPremiumExpiry, Math.max(currentTemporaryExpiry, legacyExpiry));
  localStorage.removeItem(K.legacyPremiumExpiry);
}

function getPremiumExpiryValue(key: string): number {
  migrateLegacyPremiumExpiry();
  return sanitizeTimestamp(getNum(key, 0));
}

export function getStreakData(): StreakData {
  const raw = localStorage.getItem(STREAK_KEY);
  if (!raw) return DEFAULT_STREAK_DATA;

  try {
    return sanitizeStreakData(JSON.parse(raw));
  } catch {
    return DEFAULT_STREAK_DATA;
  }
}

export function hasAcceptedInitialLegalConsent(): boolean {
  return getBool(K.initialLegalConsentAccepted);
}

export function setAcceptedInitialLegalConsent(value: boolean) {
  setBool(K.initialLegalConsentAccepted, value);
}

export function saveStreakData(data: StreakData) {
  localStorage.setItem(STREAK_KEY, JSON.stringify(sanitizeStreakData(data)));
}

export function resetStreak() {
  localStorage.removeItem(STREAK_KEY);
}

export function markTutorialCatch(type: FishClass) {
  const raw = localStorage.getItem(TUTORIAL_CAUGHT_KEY);
  const map = raw ? JSON.parse(raw) : {};
  if (!map[type]) {
    map[type] = true;
    localStorage.setItem(TUTORIAL_CAUGHT_KEY, JSON.stringify(map));
  }
}

export function hasTutorialCaught(type: FishClass): boolean {
  const raw = localStorage.getItem(TUTORIAL_CAUGHT_KEY);
  const map = raw ? JSON.parse(raw) : {};
  return Boolean(map[type]);
}

export function markAdminDiscoveryCatch(type: FishClass) {
  const raw = localStorage.getItem(ADMIN_DISCOVERY_CAUGHT_KEY);
  const map = raw ? JSON.parse(raw) : {};
  if (!map[type]) {
    map[type] = true;
    localStorage.setItem(ADMIN_DISCOVERY_CAUGHT_KEY, JSON.stringify(map));
  }
}

export function hasAdminDiscoveryCatch(type: FishClass): boolean {
  const raw = localStorage.getItem(ADMIN_DISCOVERY_CAUGHT_KEY);
  const map = raw ? JSON.parse(raw) : {};
  return Boolean(map[type]);
}

export function clearAdminDiscoveryCaught() {
  localStorage.removeItem(ADMIN_DISCOVERY_CAUGHT_KEY);
}

// ── Permanent Coins ──────────────────────────────────────────────────────────

export function getPermanentCoins(): number {
  return getNum(K.permanentCoins, 0);
}

export function setPermanentCoins(value: number) {
  setNum(K.permanentCoins, Math.max(0, value));
}

export function spendPermanentCoins(amount: number): boolean {
  const cost = Math.max(0, Math.floor(amount));
  const current = getPermanentCoins();
  if (current < cost) return false;
  setPermanentCoins(current - cost);
  return true;
}

/** Called whenever sessionCoins increase. Auto-transfers 20% of the transfer base to permanent. */
export function addSessionEarning(amount: number, transferBase: number = amount): number {
  const transfer = Math.round(Math.max(0, transferBase) * 0.20);
  if (transfer > 0) {
    setPermanentCoins(getPermanentCoins() + transfer);
  }
  return transfer;
}

// ── Max Level ────────────────────────────────────────────────────────────────

export function getMaxLevelReached(): number {
  return getNum(K.maxLevelReached, 1);
}

/** 
 * Updates the maximum level passed by the user.
 * Level 1 is Tutorial. Levels 2-100 are game levels 1-99.
 * Only updates persistent storage if NOT in admin mode.
 */
export function updateMaxLevelReached(level: number) {
  // If we are in admin mode, do NOT update the user's permanent progress
  if (getAdminMode()) {
    console.log(`[AdminMode] Level ${level} passed, but user progress not updated.`);
    return;
  }

  const currentMax = getMaxLevelReached();
  if (level > currentMax) {
    setNum(K.maxLevelReached, level);
    // When a level is passed, update the unlocked level for the checkpoint system
    updateUserUnlockedLevel(level + 1);
  }
}

// ── Personal Best Score ───────────────────────────────────────────────────────

export function getPersonalBest(): number {
  return getNum(K.personalBest, 0);
}

/** Returns true if this is a new record */
export function submitPersonalBest(score: number): boolean {
  if (score > getPersonalBest()) {
    setNum(K.personalBest, score);
    return true;
  }
  return false;
}

// ── Active Vehicle ────────────────────────────────────────────────────────────

export function getActiveVehicleId(): string {
  return localStorage.getItem(K.activeVehicle) ?? 't1';
}

export function setActiveVehicleId(id: string) {
  localStorage.setItem(K.activeVehicle, id);
}

// ── Selected Start Level ──────────────────────────────────────────────────────

export function getSelectedStartLevel(): number {
  const raw = getNum(K.selectedStartLevel, 1);
  return Math.min(100, Math.max(1, raw));
}

export function setSelectedStartLevel(level: number) {
  const clamped = Math.min(100, Math.max(1, Math.floor(level)));
  setNum(K.selectedStartLevel, clamped);
}

export function getUserSelectedStartLevel(): number {
  const raw = getNum(K.userSelectedStartLevel, 1);
  return Math.min(100, Math.max(1, raw));
}

export function setUserSelectedStartLevel(level: number) {
  const clamped = Math.min(100, Math.max(1, Math.floor(level)));
  setNum(K.userSelectedStartLevel, clamped);
}

export function getUserUnlockedLevel(): number {
  const raw = getNum(K.userUnlockedLevel, 1);
  return Math.min(100, Math.max(1, raw));
}

export function updateUserUnlockedLevel(level: number) {
  const clamped = Math.min(100, Math.max(1, Math.floor(level)));
  setNum(K.userUnlockedLevel, Math.max(getUserUnlockedLevel(), clamped));
}

export function getAdminMode(): boolean {
  return getBool(K.adminMode);
}

export function setAdminMode(value: boolean) {
  const wasAdminMode = getAdminMode();
  setBool(K.adminMode, value);
  if (value && !wasAdminMode) {
    clearAdminDiscoveryCaught();
  }
}

// ── Pass Cards ───────────────────────────────────────────────────────────────

export function getPassCards(): number {
  return getNum(K.passCards, 0);
}

export function setPassCards(value: number) {
  setNum(K.passCards, Math.max(0, Math.floor(value)));
}

export function addPassCards(amount: number) {
  setPassCards(getPassCards() + amount);
}

export function usePassCard(): boolean {
  const current = getPassCards();
  if (current > 0) {
    setPassCards(current - 1);
    return true;
  }
  return false;
}

export const PREMIUM_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
export const PREMIUM_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export const RUN_RIGHT_KEYS = {
  fullRefill: K.runFullRefill,
  storageRefill: K.runStorageRefill,
  rodRefill: K.runRodRefill,
  storageSaves: K.runStorageSaves,
  rodSaves: K.runRodSaves,
} as const;

export type RunRightKey = (typeof RUN_RIGHT_KEYS)[keyof typeof RUN_RIGHT_KEYS];

export function getPremiumExpiryAt(): number {
  return Math.max(
    getPremiumExpiryValue(K.temporaryPremiumExpiry),
    getPremiumExpiryValue(K.revenueCatPremiumExpiry),
  );
}

export function isPremiumActive(): boolean {
  return Date.now() < getPremiumExpiryAt();
}

export function grantTemporaryPremiumDuration(durationMs: number) {
  const duration = sanitizeTimestamp(durationMs);
  if (duration <= 0) return;

  const nextExpiry = Math.max(Date.now(), getPremiumExpiryAt()) + duration;
  setNum(K.temporaryPremiumExpiry, nextExpiry);
}

export function setTemporaryPremiumExpiryAt(timestampMs: number) {
  setNum(K.temporaryPremiumExpiry, sanitizeTimestamp(timestampMs));
}

export function setRevenueCatPremiumExpiryAt(timestampMs: number) {
  setNum(K.revenueCatPremiumExpiry, sanitizeTimestamp(timestampMs));
}

export function getRunRightCount(key: RunRightKey): number {
  return Math.max(0, Math.floor(getNum(key, 0)));
}

export function initRunRights() {
  if (isPremiumActive()) {
    setNum(K.runFullRefill, 1);
    setNum(K.runStorageRefill, 1);
    setNum(K.runRodRefill, 1);
    setNum(K.runStorageSaves, 3);
    setNum(K.runRodSaves, 3);
  } else {
    setNum(K.runFullRefill, 0);
    setNum(K.runStorageRefill, 0);
    setNum(K.runRodRefill, 0);
    setNum(K.runStorageSaves, 0);
    setNum(K.runRodSaves, 0);
  }
  setNum(K.runAdSaves, 0);
}

export function consumeRunRight(key: RunRightKey): boolean {
  const current = getRunRightCount(key);
  if (current <= 0) return false;
  setNum(key, current - 1);
  return true;
}

export function isTutorialCompleted(): boolean {
  return getBool(K.tutorialCompleted);
}

export function setTutorialCompleted(value: boolean) {
  setBool(K.tutorialCompleted, value);
}

export function isLevel2TutorialCompleted(): boolean {
  return getBool(K.level2TutorialCompleted);
}

export function setLevel2TutorialCompleted(value: boolean) {
  setBool(K.level2TutorialCompleted, value);
}

export function getStartLevelForMode(): number {
  if (getAdminMode()) {
    return getSelectedStartLevel();
  }
  const unlocked = getUserUnlockedLevel();
  const selected = getUserSelectedStartLevel();
  const tutorialDone = isTutorialCompleted();

  if (!tutorialDone) return 1;

  // If tutorial done, we should be at least at level 2
  // We prefer the user's last selection if valid, otherwise the highest unlocked
  if (selected > 1 && selected <= unlocked) {
    return selected;
  }
  return unlocked;
}

// ── Vehicle Ownership ─────────────────────────────────────────────────────────

export function isVehicleOwned(id: string): boolean {
  if (id === 't1') return true; // T1 always owned
  return getBool(K.vehicleOwned(id));
}

export function buyVehicle(id: string): boolean {
  setBool(K.vehicleOwned(id), true);
  const boatAchMap: Record<string, string> = {
    t2: 'boat_t2',
    t3: 'boat_t3',
    t4: 'boat_t4',
    t5: 'boat_t5',
    t6: 'boat_t6',
    t7: 'boat_t7',
    t8: 'boat_t8',
    t9: 'boat_t9',
    t10: 'boat_t10',
  };
  if (boatAchMap[id]) {
    AchievementManager.getInstance().unlock(boatAchMap[id]);
  }
  return true;
}

// ── Vehicle Upgrades ──────────────────────────────────────────────────────────

export function isStoOwned(vehicleId: string, level: 1 | 2 | 3 | 4 | 5): boolean {
  return getBool(K.vehicleSto(vehicleId, level));
}

export function buySto(vehicleId: string, level: 1 | 2 | 3 | 4 | 5) {
  setBool(K.vehicleSto(vehicleId, level), true);
  const am = AchievementManager.getInstance();
  am.unlock('first_upgrade');

  const rodFlags = getRodFlags(vehicleId);
  const stoFlags = getStoFlags(vehicleId);
  if (stoFlags[4]) am.unlock('storage_max_any');
  if (rodFlags[4] && stoFlags[4]) am.unlock('both_max_any');
  if (vehicleId === 't10' && rodFlags[4] && stoFlags[4]) am.unlock('legend_full');
}

export function isRodOwned(vehicleId: string, level: 1 | 2 | 3 | 4 | 5): boolean {
  return getBool(K.vehicleRod(vehicleId, level));
}

export function buyRod(vehicleId: string, level: 1 | 2 | 3 | 4 | 5) {
  setBool(K.vehicleRod(vehicleId, level), true);
  const am = AchievementManager.getInstance();
  am.unlock('first_upgrade');

  const rodFlags = getRodFlags(vehicleId);
  const stoFlags = getStoFlags(vehicleId);
  if (rodFlags[4]) am.unlock('rod_max_any');
  if (rodFlags[4] && stoFlags[4]) am.unlock('both_max_any');
  if (vehicleId === 't10' && rodFlags[4] && stoFlags[4]) am.unlock('legend_full');
}

/** Get all STO owned flags for a vehicle as boolean[5] */
export function getStoFlags(vehicleId: string): boolean[] {
  return [1, 2, 3, 4, 5].map(n => isStoOwned(vehicleId, n as 1 | 2 | 3 | 4 | 5));
}

/** Get all ROD owned flags for a vehicle as boolean[5] */
export function getRodFlags(vehicleId: string): boolean[] {
  return [1, 2, 3, 4, 5].map(n => isRodOwned(vehicleId, n as 1 | 2 | 3 | 4 | 5));
}

export function resetProfile(vehicleIds: string[]) {
  // Clear specific known keys
  localStorage.removeItem(K.permanentCoins);
  localStorage.removeItem(K.maxLevelReached);
  localStorage.removeItem(K.personalBest);
  localStorage.removeItem(K.activeVehicle);
  localStorage.removeItem(K.selectedStartLevel);
  localStorage.removeItem(K.userSelectedStartLevel);
  localStorage.removeItem(K.userUnlockedLevel);
  localStorage.removeItem(K.adminMode);
  localStorage.removeItem(K.passCards);
  localStorage.removeItem(K.adFree);
  localStorage.removeItem(K.legacyPremiumExpiry);
  localStorage.removeItem(K.temporaryPremiumExpiry);
  localStorage.removeItem(K.revenueCatPremiumExpiry);
  localStorage.removeItem(K.runFullRefill);
  localStorage.removeItem(K.runStorageRefill);
  localStorage.removeItem(K.runRodRefill);
  localStorage.removeItem(K.runStorageSaves);
  localStorage.removeItem(K.runRodSaves);
  localStorage.removeItem(K.runAdSaves);
  localStorage.removeItem(K.initialLegalConsentAccepted);
  localStorage.removeItem(K.tutorialCompleted);
  localStorage.removeItem(K.level2TutorialCompleted);

  // Clear boosters and tutorials
  localStorage.removeItem(K.rodTutorial);
  localStorage.removeItem(K.storageTutorial);
  localStorage.removeItem(K.boatTutorial);
  localStorage.removeItem(TUTORIAL_CAUGHT_KEY);   // 'fj_tutorial_caught'
  localStorage.removeItem(ADMIN_DISCOVERY_CAUGHT_KEY);
  localStorage.removeItem('fj_achievements');
  localStorage.removeItem('fj_completed_curses');
  localStorage.removeItem('fj_caught_types');
  LEGACY_PROFILE_KEYS.forEach((key) => localStorage.removeItem(key));
  AchievementManager.getInstance().reset();

  // Clear vehicle-specific upgrades
  vehicleIds.forEach(id => {
    localStorage.removeItem(K.vehicleOwned(id));
    [1, 2, 3, 4, 5].forEach(n => {
      localStorage.removeItem(K.vehicleSto(id, n as 1 | 2 | 3 | 4 | 5));
      localStorage.removeItem(K.vehicleRod(id, n as 1 | 2 | 3 | 4 | 5));
    });
  });

  // Future-proof: Clear any key starting with 'fj_'
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('fj_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
}

// ── Score Calculation ─────────────────────────────────────────────────────────

export interface RunScoreBreakdown {
  baseScore: number;    // totalSessionCoinsEarned
  depthBonus: number;   // maxLevelReached × 50
  kingBonus: number;    // kingFishCaught × 500
  finalScore: number;
  isNewRecord: boolean;
}

export function calculateRunScore(
  totalCoinsEarned: number,
  maxLevelReached: number,
  kingFishCaught: number
): RunScoreBreakdown {
  const baseScore = totalCoinsEarned;
  const depthBonus = maxLevelReached * 50;
  const kingBonus = kingFishCaught * 500;
  const finalScore = baseScore + depthBonus + kingBonus;
  const isNewRecord = submitPersonalBest(finalScore);
  return { baseScore, depthBonus, kingBonus, finalScore, isNewRecord };
}
