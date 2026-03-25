import {
  addPassCards,
  buyVehicle,
  getPermanentCoins,
  getStreakData,
  resetStreak,
  saveStreakData,
  setPermanentCoins,
  setPremiumExpiry,
} from "@/game/storage";
import { DAILY_REWARDS, type DailyReward, type DailyRewardType } from "@/constants/dailyRewards";

export type ClaimResult = "claimed" | "already_claimed" | "not_available";

const BOOSTERS_STORAGE_KEY = "global_boosters";
const PREMIUM_EXPIRY_KEY = "fj_premiumExpiry";
const SESSION_DISMISS_KEY = "fj_dailyRewardDismissedDate";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function parseLocalDateString(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  date.setHours(0, 0, 0, 0);
  return date;
}

function readGlobalBoosters(): Record<string, unknown> {
  const raw = localStorage.getItem(BOOSTERS_STORAGE_KEY);
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export class DailyRewardManager {
  private static instance: DailyRewardManager;

  static getInstance() {
    if (!this.instance) {
      this.instance = new DailyRewardManager();
    }
    return this.instance;
  }

  private todayStr(): string {
    return new Date().toLocaleDateString("en-CA");
  }

  private dispatchEconomyUpdate() {
    window.dispatchEvent(new Event("storage"));
  }

  isClaimedToday(): boolean {
    return getStreakData().lastClaimDate === this.todayStr();
  }

  dismissForSession() {
    try {
      sessionStorage.setItem(SESSION_DISMISS_KEY, this.todayStr());
    } catch {
      // Best effort only.
    }
  }

  private isDismissedForSession(): boolean {
    try {
      return sessionStorage.getItem(SESSION_DISMISS_KEY) === this.todayStr();
    } catch {
      return false;
    }
  }

  private clearSessionDismiss() {
    try {
      sessionStorage.removeItem(SESSION_DISMISS_KEY);
    } catch {
      // Best effort only.
    }
  }

  shouldShowModal(): boolean {
    const data = getStreakData();
    if (data.completed || data.currentDay >= 30) return false;
    if (data.lastClaimDate === this.todayStr()) return false;
    return !this.isDismissedForSession();
  }

  checkAndUpdateStreak(): void {
    const data = getStreakData();
    if (!data.lastClaimDate) return;

    const lastClaimDate = parseLocalDateString(data.lastClaimDate);
    const todayDate = parseLocalDateString(this.todayStr());
    if (!lastClaimDate || !todayDate) {
      resetStreak();
      return;
    }

    const diffDays = Math.floor((todayDate.getTime() - lastClaimDate.getTime()) / DAY_IN_MS);
    if (diffDays > 1) {
      resetStreak();
    }
  }

  getCurrentReward(): DailyReward {
    this.checkAndUpdateStreak();
    const data = getStreakData();
    const targetDay = data.completed ? 30 : Math.min(30, data.currentDay + 1);
    return DAILY_REWARDS.find((reward) => reward.day === targetDay) ?? DAILY_REWARDS[0];
  }

  getAllRewards(): DailyReward[] {
    return DAILY_REWARDS;
  }

  getStreakDay(): number {
    this.checkAndUpdateStreak();
    return getStreakData().currentDay;
  }

  claim(): ClaimResult {
    this.checkAndUpdateStreak();
    if (this.isClaimedToday()) return "already_claimed";

    const data = getStreakData();
    const nextDay = data.currentDay + 1;
    if (nextDay > 30) return "not_available";

    const rewardDef = DAILY_REWARDS.find((reward) => reward.day === nextDay);
    if (!rewardDef) return "not_available";

    this.applyReward(rewardDef.reward);

    saveStreakData({
      currentDay: nextDay,
      lastClaimDate: this.todayStr(),
      completed: nextDay === 30,
    });

    this.clearSessionDismiss();
    this.dispatchEconomyUpdate();
    return "claimed";
  }

  private applyReward(reward: DailyRewardType) {
    if (reward.type === "coin") {
      setPermanentCoins(getPermanentCoins() + reward.amount);
      return;
    }

    if (reward.type === "booster") {
      const boosters = readGlobalBoosters();
      const currentAmount = Math.max(0, Math.floor(Number(boosters[reward.booster]) || 0));
      boosters[reward.booster] = currentAmount + reward.amount;
      localStorage.setItem(BOOSTERS_STORAGE_KEY, JSON.stringify(boosters));
      return;
    }

    if (reward.type === "pass_card") {
      addPassCards(reward.amount);
      return;
    }

    if (reward.type === "ad_free") {
      const currentExpiry = Math.max(0, Math.floor(Number(localStorage.getItem(PREMIUM_EXPIRY_KEY) || 0)));
      const now = Date.now();
      const remainingDuration = Math.max(0, currentExpiry - now);
      setPremiumExpiry(remainingDuration + reward.hours * 60 * 60 * 1000);
      return;
    }

    if (reward.type === "boat") {
      buyVehicle(reward.vehicleId);
      return;
    }

    reward.rewards.forEach((entry) => this.applyReward(entry));
  }
}
