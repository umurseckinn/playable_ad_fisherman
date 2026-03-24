export type DailyRewardType =
  | { type: "coin"; amount: number }
  | { type: "booster"; booster: "harpoon" | "net" | "tnt" | "anchor"; amount: number }
  | { type: "pass_card"; amount: number }
  | { type: "ad_free"; hours: number }
  | { type: "boat"; vehicleId: string }
  | { type: "multi"; rewards: Exclude<DailyRewardType, { type: "multi" }>[] };

export interface DailyReward {
  day: number;
  reward: DailyRewardType;
  milestone?: boolean;
  ultra?: boolean;
}

export const DAILY_REWARDS: DailyReward[] = [
  { day: 1, reward: { type: "coin", amount: 80 } },
  { day: 2, reward: { type: "booster", booster: "harpoon", amount: 1 } },
  { day: 3, reward: { type: "coin", amount: 100 } },
  { day: 4, reward: { type: "booster", booster: "net", amount: 1 } },
  { day: 5, reward: { type: "coin", amount: 120 } },
  { day: 6, reward: { type: "booster", booster: "tnt", amount: 1 } },
  { day: 7, reward: { type: "multi", rewards: [{ type: "pass_card", amount: 1 }, { type: "coin", amount: 150 }] }, milestone: true },
  { day: 8, reward: { type: "coin", amount: 150 } },
  { day: 9, reward: { type: "booster", booster: "anchor", amount: 1 } },
  { day: 10, reward: { type: "coin", amount: 180 } },
  { day: 11, reward: { type: "booster", booster: "harpoon", amount: 1 } },
  { day: 12, reward: { type: "coin", amount: 200 } },
  { day: 13, reward: { type: "ad_free", hours: 24 } },
  { day: 14, reward: { type: "multi", rewards: [{ type: "coin", amount: 200 }, { type: "booster", booster: "net", amount: 1 }] }, milestone: true },
  { day: 15, reward: { type: "coin", amount: 220 } },
  { day: 16, reward: { type: "booster", booster: "tnt", amount: 1 } },
  { day: 17, reward: { type: "coin", amount: 250 } },
  { day: 18, reward: { type: "ad_free", hours: 24 } },
  { day: 19, reward: { type: "coin", amount: 280 } },
  { day: 20, reward: { type: "pass_card", amount: 1 }, milestone: true },
  { day: 21, reward: { type: "coin", amount: 300 } },
  { day: 22, reward: { type: "booster", booster: "anchor", amount: 1 } },
  { day: 23, reward: { type: "coin", amount: 330 } },
  { day: 24, reward: { type: "ad_free", hours: 24 } },
  { day: 25, reward: { type: "coin", amount: 350 } },
  { day: 26, reward: { type: "booster", booster: "harpoon", amount: 1 } },
  { day: 27, reward: { type: "coin", amount: 380 } },
  { day: 28, reward: { type: "multi", rewards: [{ type: "coin", amount: 400 }, { type: "booster", booster: "tnt", amount: 1 }] } },
  { day: 29, reward: { type: "coin", amount: 420 } },
  { day: 30, reward: { type: "boat", vehicleId: "t4" }, milestone: true, ultra: true },
];
