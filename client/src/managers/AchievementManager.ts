import { ACHIEVEMENTS, type AchievementDef } from "@/constants/achievements";

type AchievementStore = Record<string, {
  unlocked: boolean;
  unlockedAt?: number;
  progress?: number;
}>;

export type AchievementState = AchievementDef & {
  unlocked: boolean;
  progress?: number;
  unlockedAt?: number;
};

const STORAGE_KEY = "fj_achievements";

export class AchievementManager {
  private static instance: AchievementManager | null = null;
  private onUnlock: ((def: AchievementDef) => void) | null = null;

  static getInstance() {
    if (!AchievementManager.instance) {
      AchievementManager.instance = new AchievementManager();
    }
    return AchievementManager.instance;
  }

  private readStore(): AchievementStore {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw) as AchievementStore;
    } catch {
      return {};
    }
  }

  private writeStore(store: AchievementStore) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }

  private getDef(id: string) {
    return ACHIEVEMENTS.find((achievement) => achievement.id === id);
  }

  unlock(id: string): boolean {
    const def = this.getDef(id);
    if (!def) return false;

    const store = this.readStore();
    const current = store[id];
    if (current?.unlocked) return false;

    store[id] = {
      unlocked: true,
      unlockedAt: Date.now(),
      progress: current?.progress ?? def.target,
    };
    this.writeStore(store);
    this.onUnlock?.(def);
    return true;
  }

  increment(id: string, amount: number = 1): boolean {
    const def = this.getDef(id);
    if (!def) return false;

    const store = this.readStore();
    const current = store[id] ?? { unlocked: false, progress: 0 };
    const nextProgress = Math.max(0, (current.progress ?? 0) + amount);
    store[id] = {
      ...current,
      progress: nextProgress,
    };
    this.writeStore(store);

    if (def.target && nextProgress >= def.target) {
      return this.unlock(id);
    }
    return false;
  }

  syncProgress(id: string, progress: number): boolean {
    const def = this.getDef(id);
    if (!def) return false;

    const store = this.readStore();
    const current = store[id] ?? { unlocked: false, progress: 0 };
    const nextProgress = Math.max(current.progress ?? 0, Math.max(0, progress));
    store[id] = {
      ...current,
      progress: nextProgress,
    };
    this.writeStore(store);

    if (def.target && nextProgress >= def.target) {
      return this.unlock(id);
    }
    return false;
  }

  getProgress(id: string): number {
    return this.readStore()[id]?.progress ?? 0;
  }

  isUnlocked(id: string): boolean {
    return Boolean(this.readStore()[id]?.unlocked);
  }

  getAll(): AchievementState[] {
    const store = this.readStore();
    return ACHIEVEMENTS.map((def) => ({
      ...def,
      unlocked: Boolean(store[def.id]?.unlocked),
      progress: store[def.id]?.progress,
      unlockedAt: store[def.id]?.unlockedAt,
    }));
  }

  setOnUnlock(cb: ((def: AchievementDef) => void) | null) {
    this.onUnlock = cb;
  }

  reset() {
    localStorage.removeItem(STORAGE_KEY);
  }
}
