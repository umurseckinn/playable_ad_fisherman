import { t } from "@/lib/i18n";
import { type FishClass } from "@/game/types";
import { type ParticleShape } from "@/constants/fishThemes";

export type ItemAnimationStyle = "spin_land" | "float_up" | "burst_in" | "orbit_settle";

export interface ItemTheme {
  glowColor: string;
  glowColorAlt: string;
  particleColors: string[];
  particleShapes: ParticleShape[];
  overlayTint: string;
  animationStyle: ItemAnimationStyle;
  subTitle: string;
}

export type RewardItemId = "gold_doubloon" | "env_bubbles" | "shell";

export const itemThemes: Record<RewardItemId, ItemTheme> = {
  gold_doubloon: {
    glowColor: "rgba(255, 200, 30, 0.95)",
    glowColorAlt: "rgba(180, 100, 0, 0.55)",
    particleColors: ["#ffd700", "#ffb300", "#ffe57f", "#ffffff", "#ff8f00"],
    particleShapes: ["star", "sparkle", "diamond"],
    overlayTint: "rgba(12, 8, 0, 0.80)",
    animationStyle: "spin_land",
    subTitle: t("discovery.item.gold_doubloon.subtitle", "Altin kazandin! 🪙"),
  },
  env_bubbles: {
    glowColor: "rgba(0, 220, 240, 0.90)",
    glowColorAlt: "rgba(150, 245, 255, 0.50)",
    particleColors: ["#00e5ff", "#80deea", "#e0f7fa", "#ffffff", "#b2ebf2"],
    particleShapes: ["bubble", "circle", "sparkle"],
    overlayTint: "rgba(0, 8, 18, 0.80)",
    animationStyle: "float_up",
    subTitle: t("discovery.item.env_bubbles.subtitle", "Baloncuk kazandin! 🫧"),
  },
  shell: {
    glowColor: "rgba(210, 170, 255, 0.85)",
    glowColorAlt: "rgba(255, 200, 180, 0.45)",
    particleColors: ["#e1bee7", "#f8bbd0", "#fff9c4", "#ffffff", "#ce93d8", "#ffccbc"],
    particleShapes: ["sparkle", "star", "bubble"],
    overlayTint: "rgba(10, 5, 12, 0.78)",
    animationStyle: "orbit_settle",
    subTitle: t("discovery.item.shell.subtitle", "Deniz kabugu kazandin! 🐚"),
  },
};

export const defaultItemTheme: ItemTheme = {
  glowColor: "rgba(255, 220, 80, 0.75)",
  glowColorAlt: "rgba(255, 240, 150, 0.45)",
  particleColors: ["#ffd700", "#ffe566", "#fff4b8", "#ffffff"],
  particleShapes: ["star", "sparkle", "circle"],
  overlayTint: "rgba(8, 8, 15, 0.78)",
  animationStyle: "burst_in",
  subTitle: t("discovery.item.default.subtitle", "Yeni bir odul kazandin! ✨"),
};

export function isRewardItemType(type: FishClass): type is RewardItemId {
  return type in itemThemes;
}
