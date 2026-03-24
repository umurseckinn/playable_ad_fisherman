import { t } from "@/lib/i18n";
import { type FishClass } from "@/game/types";

export type FishRarity = "common" | "rare" | "legendary";
export type ParticleShape = "circle" | "star" | "diamond" | "bubble" | "sparkle";
export type FishIdleAnimation = "float" | "drift" | "pulse";
export type FishEntryAnimation = "default" | "tide" | "zap";
export type FishParticleMode =
  | "default"
  | "bubbles"
  | "lava"
  | "leaf"
  | "moon"
  | "mushroom"
  | "sakura"
  | "tide"
  | "zap";

export interface FishTheme {
  rarity: FishRarity;
  glowColor: string;
  glowColorAlt: string;
  particleColors: string[];
  particleShapes: ParticleShape[];
  overlayTint: string;
  subTitle: string;
  idleAnimation: FishIdleAnimation;
  entryAnimation: FishEntryAnimation;
  particleMode: FishParticleMode;
}

export type DiscoveryFishId =
  | "bubble"
  | "bubbles"
  | "candy"
  | "crystal"
  | "galaxy"
  | "lava"
  | "leaf"
  | "moon"
  | "mushroom"
  | "sakura"
  | "tide"
  | "zap"
  | "king";

export const fishThemes: Record<DiscoveryFishId, FishTheme> = {
  bubble: {
    rarity: "common",
    glowColor: "rgba(147, 210, 255, 0.90)",
    glowColorAlt: "rgba(200, 235, 255, 0.60)",
    particleColors: ["#b3e5fc", "#81d4fa", "#e1f5fe", "#ffffff", "#c8eeff"],
    particleShapes: ["bubble", "circle", "sparkle"],
    overlayTint: "rgba(8, 18, 35, 0.76)",
    subTitle: t("discovery.fish.bubble.subtitle", "Baloncuklarin sesi duyuldu! 🫧"),
    idleAnimation: "float",
    entryAnimation: "default",
    particleMode: "default",
  },
  bubbles: {
    rarity: "rare",
    glowColor: "rgba(0, 205, 220, 0.45)",
    glowColorAlt: "rgba(140, 245, 255, 0.65)",
    particleColors: ["#00d4e8", "#7ef5ff", "#b8f7ff", "#ffffff", "#40e8f5"],
    particleShapes: ["bubble", "bubble", "bubble", "sparkle", "bubble"],
    overlayTint: "rgba(8, 35, 55, 0.84)",
    subTitle: t("discovery.fish.bubbles.subtitle", "It's time to relax! 💦"),
    idleAnimation: "float",
    entryAnimation: "default",
    particleMode: "bubbles",
  },
  candy: {
    rarity: "common",
    glowColor: "rgba(255, 150, 170, 0.88)",
    glowColorAlt: "rgba(255, 200, 210, 0.55)",
    particleColors: ["#f48fb1", "#fce4ec", "#ff80ab", "#ffe0e6", "#ffffff"],
    particleShapes: ["circle", "star", "sparkle"],
    overlayTint: "rgba(20, 8, 12, 0.76)",
    subTitle: t("discovery.fish.candy.subtitle", "Tatli bir surpriz! 🍬"),
    idleAnimation: "drift",
    entryAnimation: "default",
    particleMode: "default",
  },
  crystal: {
    rarity: "rare",
    glowColor: "rgba(180, 130, 255, 0.92)",
    glowColorAlt: "rgba(130, 220, 255, 0.60)",
    particleColors: ["#ce93d8", "#b39ddb", "#80deea", "#e1bee7", "#ffffff", "#f3e5f5"],
    particleShapes: ["diamond", "sparkle", "star"],
    overlayTint: "rgba(10, 5, 25, 0.80)",
    subTitle: t("discovery.fish.crystal.subtitle", "Kristal berrakliginda bir kesif! 💎"),
    idleAnimation: "pulse",
    entryAnimation: "default",
    particleMode: "default",
  },
  galaxy: {
    rarity: "rare",
    glowColor: "rgba(130, 80, 255, 0.90)",
    glowColorAlt: "rgba(255, 80, 180, 0.50)",
    particleColors: ["#7c4dff", "#e040fb", "#00e5ff", "#ffffff", "#b388ff", "#ff80ab"],
    particleShapes: ["star", "sparkle", "circle"],
    overlayTint: "rgba(4, 2, 18, 0.82)",
    subTitle: t("discovery.fish.galaxy.subtitle", "Galaksiden bir ziyaretci! 🌌"),
    idleAnimation: "drift",
    entryAnimation: "default",
    particleMode: "default",
  },
  lava: {
    rarity: "rare",
    glowColor: "rgba(255, 100, 20, 0.95)",
    glowColorAlt: "rgba(255, 60, 0, 0.55)",
    particleColors: ["#ff6d00", "#ff3d00", "#ffab40", "#bf360c", "#ffccbc"],
    particleShapes: ["circle", "sparkle", "diamond"],
    overlayTint: "rgba(18, 4, 0, 0.84)",
    subTitle: t("discovery.fish.lava.subtitle", "Volkanin derinliklerinden cikti! 🌋"),
    idleAnimation: "pulse",
    entryAnimation: "default",
    particleMode: "lava",
  },
  leaf: {
    rarity: "common",
    glowColor: "rgba(255, 160, 30, 0.88)",
    glowColorAlt: "rgba(200, 80, 10, 0.50)",
    particleColors: ["#ff8f00", "#e65100", "#ffca28", "#ff6d00", "#ffe082"],
    particleShapes: ["sparkle", "star", "circle"],
    overlayTint: "rgba(15, 5, 0, 0.78)",
    subTitle: t("discovery.fish.leaf.subtitle", "Sonbahar sularindan bir selam! 🍂"),
    idleAnimation: "drift",
    entryAnimation: "default",
    particleMode: "leaf",
  },
  moon: {
    rarity: "rare",
    glowColor: "rgba(200, 210, 255, 0.88)",
    glowColorAlt: "rgba(255, 230, 150, 0.50)",
    particleColors: ["#e8eaf6", "#c5cae9", "#fff9c4", "#ffffff", "#b0bec5", "#fffde7"],
    particleShapes: ["star", "sparkle", "bubble"],
    overlayTint: "rgba(5, 5, 18, 0.82)",
    subTitle: t("discovery.fish.moon.subtitle", "Ayin yansimasindan dogdu! 🌙"),
    idleAnimation: "float",
    entryAnimation: "default",
    particleMode: "moon",
  },
  mushroom: {
    rarity: "rare",
    glowColor: "rgba(220, 50, 50, 0.90)",
    glowColorAlt: "rgba(180, 60, 180, 0.45)",
    particleColors: ["#e53935", "#ff8a65", "#ffd54f", "#ce93d8", "#ffffff", "#ffccbc"],
    particleShapes: ["circle", "sparkle", "star"],
    overlayTint: "rgba(15, 2, 2, 0.82)",
    subTitle: t("discovery.fish.mushroom.subtitle", "Buyulu ormanin sirri! 🍄"),
    idleAnimation: "pulse",
    entryAnimation: "default",
    particleMode: "mushroom",
  },
  sakura: {
    rarity: "common",
    glowColor: "rgba(255, 180, 200, 0.88)",
    glowColorAlt: "rgba(255, 210, 225, 0.55)",
    particleColors: ["#f8bbd0", "#f48fb1", "#fce4ec", "#ffffff", "#ff80ab", "#ffd6e0"],
    particleShapes: ["circle", "sparkle", "bubble"],
    overlayTint: "rgba(18, 5, 10, 0.76)",
    subTitle: t("discovery.fish.sakura.subtitle", "Kiraz ciceklerinin dansi! 🌸"),
    idleAnimation: "drift",
    entryAnimation: "default",
    particleMode: "sakura",
  },
  tide: {
    rarity: "rare",
    glowColor: "rgba(0, 210, 230, 0.92)",
    glowColorAlt: "rgba(100, 240, 255, 0.55)",
    particleColors: ["#00e5ff", "#80deea", "#b2ebf2", "#ffffff", "#0097a7", "#e0f7fa"],
    particleShapes: ["bubble", "circle", "sparkle"],
    overlayTint: "rgba(0, 10, 20, 0.82)",
    subTitle: t("discovery.fish.tide.subtitle", "Gelgitin sesi duyuldu! 🌊"),
    idleAnimation: "drift",
    entryAnimation: "tide",
    particleMode: "tide",
  },
  zap: {
    rarity: "rare",
    glowColor: "rgba(255, 230, 50, 0.95)",
    glowColorAlt: "rgba(100, 230, 255, 0.60)",
    particleColors: ["#fff176", "#ffe57f", "#00e5ff", "#ffffff", "#ffeb3b", "#b2ebf2"],
    particleShapes: ["star", "sparkle", "diamond"],
    overlayTint: "rgba(12, 12, 5, 0.82)",
    subTitle: t("discovery.fish.zap.subtitle", "Elektrik carpti! ⚡"),
    idleAnimation: "pulse",
    entryAnimation: "zap",
    particleMode: "zap",
  },
  king: {
    rarity: "legendary",
    glowColor: "rgba(255, 200, 50, 0.95)",
    glowColorAlt: "rgba(255, 140, 30, 0.65)",
    particleColors: ["#ffd700", "#ffb300", "#ffe57f", "#ffffff", "#ff6f00", "#fff9c4"],
    particleShapes: ["star", "diamond", "sparkle"],
    overlayTint: "rgba(15, 8, 0, 0.82)",
    subTitle: t("discovery.fish.king.subtitle", "Denizlerin efsanevi krali! 👑"),
    idleAnimation: "float",
    entryAnimation: "default",
    particleMode: "default",
  },
};

export const defaultFishTheme: FishTheme = {
  rarity: "common",
  glowColor: "rgba(255, 220, 80, 0.75)",
  glowColorAlt: "rgba(255, 240, 150, 0.45)",
  particleColors: ["#ffd700", "#ffe566", "#fff4b8", "#ffffff"],
  particleShapes: ["star", "sparkle", "circle"],
  overlayTint: "rgba(8, 8, 15, 0.78)",
  subTitle: t("discovery.fish.default.subtitle", "Yeni bir balik kesfedildi! ✨"),
  idleAnimation: "float",
  entryAnimation: "default",
  particleMode: "default",
};

export function isFishDiscoveryType(type: FishClass | DiscoveryFishId): type is DiscoveryFishId {
  return type in fishThemes;
}
