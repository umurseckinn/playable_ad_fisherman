import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Bomb,
  Clock3,
  Crosshair,
  EyeOff,
  Fish,
  Ghost,
  Link2,
  Orbit,
  RotateCcw,
  Scale,
  ShieldAlert,
  Shuffle,
  Skull,
  Sparkles,
  TrendingDown,
  Waves,
  Wind,
} from "lucide-react";
import { type CurseType } from "@/game/types";
import { getLanguage, t } from "@/lib/i18n";

export interface CurseStatLine {
  label: string;
  value: string;
}

export interface CursePresentation {
  title: string;
  story: string;
  stats: CurseStatLine[];
  icon: LucideIcon;
  accent: string;
  accentSoft: string;
  accentGlow: string;
  titleShadow: string;
  badgeShadow: string;
  artPath: string;
}

const CURSE_ART_IDS: Partial<Record<CurseType, string>> = {
  economic_crisis: "reverse_economy",
  final_2: "countdown",
  final_3: "reverse_market",
};

const CURSE_THEMES: Record<CurseType, Omit<CursePresentation, "title" | "story" | "stats" | "artPath">> = {
  none: {
    icon: Sparkles,
    accent: "#8BE9FD",
    accentSoft: "rgba(139, 233, 253, 0.18)",
    accentGlow: "rgba(139, 233, 253, 0.45)",
    titleShadow: "0 0 18px rgba(139, 233, 253, 0.6)",
    badgeShadow: "0 0 24px rgba(139, 233, 253, 0.28)",
  },
  heavy_waters: {
    icon: Waves,
    accent: "#6DE2FF",
    accentSoft: "rgba(109, 226, 255, 0.18)",
    accentGlow: "rgba(109, 226, 255, 0.48)",
    titleShadow: "0 0 18px rgba(109, 226, 255, 0.7)",
    badgeShadow: "0 0 24px rgba(109, 226, 255, 0.3)",
  },
  fast_current: {
    icon: Wind,
    accent: "#66B7FF",
    accentSoft: "rgba(102, 183, 255, 0.18)",
    accentGlow: "rgba(102, 183, 255, 0.45)",
    titleShadow: "0 0 18px rgba(102, 183, 255, 0.7)",
    badgeShadow: "0 0 24px rgba(102, 183, 255, 0.28)",
  },
  blind_spot: {
    icon: EyeOff,
    accent: "#D7E3F4",
    accentSoft: "rgba(215, 227, 244, 0.16)",
    accentGlow: "rgba(215, 227, 244, 0.38)",
    titleShadow: "0 0 18px rgba(215, 227, 244, 0.55)",
    badgeShadow: "0 0 24px rgba(215, 227, 244, 0.18)",
  },
  reverse_current: {
    icon: RotateCcw,
    accent: "#71F0D5",
    accentSoft: "rgba(113, 240, 213, 0.16)",
    accentGlow: "rgba(113, 240, 213, 0.42)",
    titleShadow: "0 0 18px rgba(113, 240, 213, 0.65)",
    badgeShadow: "0 0 24px rgba(113, 240, 213, 0.24)",
  },
  double_damage: {
    icon: ShieldAlert,
    accent: "#FF845C",
    accentSoft: "rgba(255, 132, 92, 0.18)",
    accentGlow: "rgba(255, 132, 92, 0.46)",
    titleShadow: "0 0 18px rgba(255, 132, 92, 0.7)",
    badgeShadow: "0 0 24px rgba(255, 132, 92, 0.32)",
  },
  economic_crisis: {
    icon: TrendingDown,
    accent: "#FF6666",
    accentSoft: "rgba(255, 102, 102, 0.18)",
    accentGlow: "rgba(255, 102, 102, 0.48)",
    titleShadow: "0 0 18px rgba(255, 102, 102, 0.7)",
    badgeShadow: "0 0 24px rgba(255, 102, 102, 0.28)",
  },
  countdown: {
    icon: Clock3,
    accent: "#FFE36A",
    accentSoft: "rgba(255, 227, 106, 0.18)",
    accentGlow: "rgba(255, 227, 106, 0.5)",
    titleShadow: "0 0 18px rgba(255, 227, 106, 0.75)",
    badgeShadow: "0 0 24px rgba(255, 227, 106, 0.28)",
  },
  skeleton_army: {
    icon: Skull,
    accent: "#F2E7CF",
    accentSoft: "rgba(242, 231, 207, 0.14)",
    accentGlow: "rgba(242, 231, 207, 0.36)",
    titleShadow: "0 0 18px rgba(242, 231, 207, 0.55)",
    badgeShadow: "0 0 24px rgba(242, 231, 207, 0.22)",
  },
  fish_escape: {
    icon: Fish,
    accent: "#79F5C4",
    accentSoft: "rgba(121, 245, 196, 0.16)",
    accentGlow: "rgba(121, 245, 196, 0.4)",
    titleShadow: "0 0 18px rgba(121, 245, 196, 0.7)",
    badgeShadow: "0 0 24px rgba(121, 245, 196, 0.24)",
  },
  time_bomb: {
    icon: Bomb,
    accent: "#FFE45C",
    accentSoft: "rgba(255, 228, 92, 0.18)",
    accentGlow: "rgba(255, 228, 92, 0.54)",
    titleShadow: "0 0 18px rgba(255, 228, 92, 0.78)",
    badgeShadow: "0 0 24px rgba(255, 228, 92, 0.28)",
  },
  dark_matter: {
    icon: Orbit,
    accent: "#B38BFF",
    accentSoft: "rgba(179, 139, 255, 0.18)",
    accentGlow: "rgba(179, 139, 255, 0.48)",
    titleShadow: "0 0 18px rgba(179, 139, 255, 0.7)",
    badgeShadow: "0 0 24px rgba(179, 139, 255, 0.3)",
  },
  chain_reaction: {
    icon: Link2,
    accent: "#7EF0FF",
    accentSoft: "rgba(126, 240, 255, 0.16)",
    accentGlow: "rgba(126, 240, 255, 0.46)",
    titleShadow: "0 0 18px rgba(126, 240, 255, 0.7)",
    badgeShadow: "0 0 24px rgba(126, 240, 255, 0.26)",
  },
  invisible_fish: {
    icon: Ghost,
    accent: "#F4F8FF",
    accentSoft: "rgba(244, 248, 255, 0.15)",
    accentGlow: "rgba(244, 248, 255, 0.42)",
    titleShadow: "0 0 18px rgba(244, 248, 255, 0.65)",
    badgeShadow: "0 0 24px rgba(244, 248, 255, 0.2)",
  },
  reverse_market: {
    icon: ArrowLeftRight,
    accent: "#FF7ACB",
    accentSoft: "rgba(255, 122, 203, 0.16)",
    accentGlow: "rgba(255, 122, 203, 0.45)",
    titleShadow: "0 0 18px rgba(255, 122, 203, 0.7)",
    badgeShadow: "0 0 24px rgba(255, 122, 203, 0.24)",
  },
  random_loop: {
    icon: Shuffle,
    accent: "#98F5E1",
    accentSoft: "rgba(152, 245, 225, 0.16)",
    accentGlow: "rgba(152, 245, 225, 0.4)",
    titleShadow: "0 0 18px rgba(152, 245, 225, 0.62)",
    badgeShadow: "0 0 24px rgba(152, 245, 225, 0.22)",
  },
  reverse_weight: {
    icon: Scale,
    accent: "#FFA6F6",
    accentSoft: "rgba(255, 166, 246, 0.16)",
    accentGlow: "rgba(255, 166, 246, 0.45)",
    titleShadow: "0 0 18px rgba(255, 166, 246, 0.7)",
    badgeShadow: "0 0 24px rgba(255, 166, 246, 0.24)",
  },
  random_curse: {
    icon: Sparkles,
    accent: "#D993FF",
    accentSoft: "rgba(217, 147, 255, 0.16)",
    accentGlow: "rgba(217, 147, 255, 0.48)",
    titleShadow: "0 0 18px rgba(217, 147, 255, 0.75)",
    badgeShadow: "0 0 24px rgba(217, 147, 255, 0.28)",
  },
  combo_1: {
    icon: Waves,
    accent: "#7DE7FF",
    accentSoft: "rgba(125, 231, 255, 0.17)",
    accentGlow: "rgba(125, 231, 255, 0.48)",
    titleShadow: "0 0 18px rgba(125, 231, 255, 0.74)",
    badgeShadow: "0 0 24px rgba(125, 231, 255, 0.28)",
  },
  combo_2: {
    icon: TrendingDown,
    accent: "#FF8C6B",
    accentSoft: "rgba(255, 140, 107, 0.18)",
    accentGlow: "rgba(255, 140, 107, 0.48)",
    titleShadow: "0 0 18px rgba(255, 140, 107, 0.74)",
    badgeShadow: "0 0 24px rgba(255, 140, 107, 0.3)",
  },
  combo_3: {
    icon: Orbit,
    accent: "#FFD36A",
    accentSoft: "rgba(255, 211, 106, 0.18)",
    accentGlow: "rgba(255, 211, 106, 0.5)",
    titleShadow: "0 0 18px rgba(255, 211, 106, 0.75)",
    badgeShadow: "0 0 24px rgba(255, 211, 106, 0.3)",
  },
  final_1: {
    icon: Skull,
    accent: "#FF8D8D",
    accentSoft: "rgba(255, 141, 141, 0.18)",
    accentGlow: "rgba(255, 141, 141, 0.5)",
    titleShadow: "0 0 18px rgba(255, 141, 141, 0.8)",
    badgeShadow: "0 0 24px rgba(255, 141, 141, 0.3)",
  },
  final_2: {
    icon: Clock3,
    accent: "#FFE36A",
    accentSoft: "rgba(255, 227, 106, 0.18)",
    accentGlow: "rgba(255, 227, 106, 0.52)",
    titleShadow: "0 0 18px rgba(255, 227, 106, 0.78)",
    badgeShadow: "0 0 24px rgba(255, 227, 106, 0.3)",
  },
  final_3: {
    icon: ArrowLeftRight,
    accent: "#FF8BC6",
    accentSoft: "rgba(255, 139, 198, 0.18)",
    accentGlow: "rgba(255, 139, 198, 0.46)",
    titleShadow: "0 0 18px rgba(255, 139, 198, 0.75)",
    badgeShadow: "0 0 24px rgba(255, 139, 198, 0.28)",
  },
  one_chance: {
    icon: Crosshair,
    accent: "#FFD86F",
    accentSoft: "rgba(255, 216, 111, 0.18)",
    accentGlow: "rgba(255, 216, 111, 0.5)",
    titleShadow: "0 0 18px rgba(255, 216, 111, 0.75)",
    badgeShadow: "0 0 24px rgba(255, 216, 111, 0.26)",
  },
};

const CURSE_DETAILS: Record<CurseType, { title: string; stats: CurseStatLine[]; story: string }> = {
  none: {
    title: t("curses.none.title", "No Curse"),
    stats: [],
    story: t("curses.none.story", "The sea feels normal for now. The wind is steady and the water is calm. It is a quiet moment between storms. Enjoy it while it lasts."),
  },
  heavy_waters: {
    title: t("curses.heavy_waters.title", "Heavy Waters"),
    stats: [{ label: t("common.weight", "Weight"), value: "All fish weight x1.5" }],
    story: t("curses.heavy_waters.story", "The ocean thickens as if it were molasses. Every catch drags harder against the hull and your storage fills faster than usual. Old sailors say these waters are weighted by forgotten treasure. Steady hands and light hauls are the only way through."),
  },
  fast_current: {
    title: t("curses.fast_current.title", "Fast Current"),
    stats: [{ label: t("common.speed", "Speed"), value: "All fish speed x1.5" }],
    story: t("curses.fast_current.story", "A sharp current slices through the sea and everything moves with it. Fish streak past the hook with barely a shadow. Nets feel lighter, but the hunt is far more frantic. It is a level that rewards quick reactions and clean casts."),
  },
  blind_spot: {
    title: t("curses.blind_spot.title", "Blind Spot"),
    stats: [{ label: t("common.visibility", "Visibility"), value: "Top 40% of water obscured" }],
    story: t("curses.blind_spot.story", "A cold fog drifts across the surface and swallows the upper sea. What was once clear is now a silhouette. You can feel the fish above, but you cannot see them. The ocean tests your instincts more than your eyes."),
  },
  reverse_current: {
    title: t("curses.reverse_current.title", "Reverse Current"),
    stats: [{ label: t("common.direction", "Direction"), value: "30% of fish move right" }],
    story: t("curses.reverse_current.story", "The current curls back on itself, confusing every shoal. Some fish now flee the hook by rushing toward open water. The sea feels like a maze of shifting doors. Trust only what you track with patience."),
  },
  double_damage: {
    title: t("curses.double_damage.title", "Double Damage"),
    stats: [{ label: t("common.coral", "Coral"), value: "Coral hits cost 2 attempts" }],
    story: t("curses.double_damage.story", "The reef turns hostile and every mistake cuts twice as deep. Hooks crack and lines strain under the pressure. Veterans treat this curse like a duel with the seabed. Precision becomes your greatest shield."),
  },
  economic_crisis: {
    title: t("curses.economic_crisis.title", "Economic Crisis"),
    stats: [{ label: t("common.value", "Value"), value: "All fish value -30%" }],
    story: t("curses.economic_crisis.story", "Markets dry up across the coast and prices plunge. Even rare catches feel ordinary in the ledger. The voyage becomes a test of volume, not prestige. Only the clever turn scarcity into profit."),
  },
  countdown: {
    title: t("curses.countdown.title", "Countdown"),
    stats: [{ label: t("common.capacity", "Capacity"), value: "Storage -5 every 10s" }],
    story: t("curses.countdown.story", "Your hold begins to leak as if time itself is corroding it. Every ten seconds the space shrinks and choices become sharper. The ocean whispers to hurry, yet panic only speeds the loss. Fish smart, sell fast, and move on."),
  },
  skeleton_army: {
    title: t("curses.skeleton_army.title", "Skeleton Army"),
    stats: [{ label: t("common.spawn", "Spawn"), value: "Skeleton spawn chance 80%" }],
    story: t("curses.skeleton_army.story", "Bones rise from the deep like a marching tide. The water fills with pale shapes that sap your haul. Each skeleton is a reminder of what the sea took before. The smart keep their distance and their balance."),
  },
  fish_escape: {
    title: t("curses.fish_escape.title", "Fish Escape"),
    stats: [{ label: t("common.escape", "Escape"), value: "30% catch escape chance" }],
    story: t("curses.fish_escape.story", "The fish are skittish tonight, slipping free at the last second. Lines go slack and empty hooks return in silence. Legends say the sea is warning you to slow down. Patience is the only cure for a fleeing school."),
  },
  time_bomb: {
    title: t("curses.time_bomb.title", "Time Bomb"),
    stats: [{ label: t("common.inventory", "Inventory"), value: "Random item removed every 8s" }],
    story: t("curses.time_bomb.story", "Your cargo becomes unstable, vanishing as if snatched by unseen hands. Every eight seconds something is lost to the deep. It feels like sailing through a storm of thieves. Catch with urgency and keep your hold lean."),
  },
  dark_matter: {
    title: t("curses.dark_matter.title", "Dark Matter"),
    stats: [{ label: t("common.obstacles", "Obstacles"), value: "Obstacles become invisible" }],
    story: t("curses.dark_matter.story", "The seabed is cloaked in shadow and the world feels incomplete. You can sense the reefs but cannot see them. Every cast risks a sudden stop. The ocean demands memory and caution in equal measure."),
  },
  chain_reaction: {
    title: t("curses.chain_reaction.title", "Chain Reaction"),
    stats: [{ label: t("common.chain", "Chain"), value: "Caught fish pulls nearby fish" }],
    story: t("curses.chain_reaction.story", "When one fish rises, others follow as if bound by fate. The water stirs with sudden, linked motion. It can be a blessing or a burden depending on what you pull. Choose your target wisely and the sea will answer."),
  },
  invisible_fish: {
    title: t("curses.invisible_fish.title", "Invisible Fish"),
    stats: [{ label: t("common.visibility", "Visibility"), value: "Fish are invisible" }],
    story: t("curses.invisible_fish.story", "The sea is full of ghosts. You can hear splashes and feel the current shift, but the fish themselves are unseen. Hooks must follow instinct and timing instead of sight. It is a silent test of rhythm and nerve."),
  },
  reverse_market: {
    title: t("curses.reverse_market.title", "Reverse Market"),
    stats: [{ label: t("common.prices", "Prices"), value: "Sell -50%, Buy +50%" }],
    story: t("curses.reverse_market.story", "Merchants flip their ledgers and your profits shrink. Goods cost more, and sales barely cover the trip. The sea feels harsher when every coin is worth less. Only the bold profit in a flipped economy."),
  },
  random_loop: {
    title: t("curses.random_loop.title", "Random Loop"),
    stats: [{ label: t("common.swing", "Swing"), value: "Hook swing speed changes constantly" }],
    story: t("curses.random_loop.story", "The line wobbles as if caught in restless winds. The hook’s rhythm never stays the same for long. Every cast is a new puzzle to solve. Flexibility wins over habit in these shifting currents."),
  },
  reverse_weight: {
    title: t("curses.reverse_weight.title", "Reverse Weight"),
    stats: [{ label: t("common.gauge", "Gauge"), value: "Weight meter reversed" }],
    story: t("curses.reverse_weight.story", "The scales lie and the hold feels lighter than it is. What looks safe can still sink you. Captains whisper of cursed compasses and reversed tides. Trust your memory, not the gauge."),
  },
  random_curse: {
    title: t("curses.random_curse.title", "Random Curse"),
    stats: [{ label: t("common.cycle", "Cycle"), value: "Curse changes every 15s" }],
    story: t("curses.random_curse.story", "The ocean refuses to keep a single rule. Every fifteen seconds a new danger rises and the old one fades. You must adapt faster than the tide itself. Survive by reading the sea’s sudden moods."),
  },
  combo_1: {
    title: t("curses.combo_1.title", "Combo I: Heavy Waters + Fast Current"),
    stats: [
      { label: t("common.weight", "Weight"), value: "All fish weight x1.5" },
      { label: t("common.speed", "Speed"), value: "All fish speed x1.5" },
    ],
    story: t("curses.combo_1.story", "Two curses merge into a single, overwhelming tide. The water is thick and the fish are fast, demanding both strength and speed. Only a true master of the currents can haul these treasures."),
  },
  combo_2: {
    title: t("curses.combo_2.title", "Combo II: Economic Crisis + Double Damage"),
    stats: [
      { label: t("common.value", "Value"), value: "All fish value -30%" },
      { label: t("common.coral", "Coral"), value: "Coral hits cost 2 attempts" },
    ],
    story: t("curses.combo_2.story", "Profits fall while the reef grows sharper. Every mistake now costs twice as much in time and value. The sea dares you to keep fishing anyway. Careful navigation is the only way to earn back what is lost."),
  },
  combo_3: {
    title: t("curses.combo_3.title", "Combo III: Heavy + Fast + Economic"),
    stats: [
      { label: t("common.weight", "Weight"), value: "All fish weight x1.5" },
      { label: t("common.speed", "Speed"), value: "All fish speed x1.5" },
      { label: t("common.value", "Value"), value: "All fish value -30%" },
    ],
    story: t("curses.combo_3.story", "This is a storm of every hardship at once. Fish are heavier, faster, and worth less than before. The sea demands courage more than profit. Survive the level and you earn a story worth telling."),
  },
  final_1: {
    title: t("curses.final_1.title", "Final I: Invisible Fish + Skeleton Army + Double Damage"),
    stats: [
      { label: t("common.visibility", "Visibility"), value: "Fish invisible" },
      { label: t("common.spawn", "Spawn"), value: "Skeleton spawn chance 80%" },
      { label: t("common.coral", "Coral"), value: "Coral hits cost 2 attempts" },
    ],
    story: t("curses.final_1.story", "The abyss hides its prey and fills the water with bones. You must hook what you cannot see while avoiding what you cannot afford to hit. Every cast feels like a gamble against the deep. This is the ocean at its most unforgiving."),
  },
  final_2: {
    title: t("curses.final_2.title", "Final II: Countdown + Chain Reaction + Fast Current"),
    stats: [
      { label: t("common.capacity", "Capacity"), value: "Storage -5 every 10s" },
      { label: t("common.chain", "Chain"), value: "Caught fish pulls nearby fish" },
      { label: t("common.speed", "Speed"), value: "All fish speed x1.5" },
    ],
    story: t("curses.final_2.story", "Time compresses and the sea races forward. Your hold shrinks while the fish surge faster than ever. The chain effect can save you or bury you under weight. Choose fast, sell faster, and trust your instincts."),
  },
  final_3: {
    title: t("curses.final_3.title", "Final III: Reverse Market + Fish Escape"),
    stats: [
      { label: t("common.prices", "Prices"), value: "Sell -50%, Buy +50%" },
      { label: t("common.escape", "Escape"), value: "30% catch escape chance" },
    ],
    story: t("curses.final_3.story", "The market turns against you and the fish refuse to stay. Every haul feels like it vanishes in your hands. It is a test of persistence more than luck. Push forward and claim your place among the legends."),
  },
  one_chance: {
    title: t("curses.one_chance.title", "One Chance"),
    stats: [{ label: t("common.attempts", "Attempts"), value: "1 hook durability only" }],
    story: t("curses.one_chance.story", "You sail with only one hook heart left. Clean casts are still allowed, but the first real break ends the voyage. The sea punishes mistakes, not patience. Keep your line safe and make every risk count."),
  },
};

export function getCurseActionLabel() {
  switch (getLanguage()) {
    case "tr":
      return "LANETE BAŞLA";
    case "es":
      return "INICIAR MALDICIÓN";
    case "pt-br":
      return "INICIAR MALDIÇÃO";
    case "de":
      return "FLUCH STARTEN";
    case "fr":
      return "LANCER LA MALÉDICTION";
    case "it":
      return "AVVIA MALEDIZIONE";
    case "ru":
      return "НАЧАТЬ ПРОКЛЯТИЕ";
    case "ja":
      return "呪いを始める";
    case "ko":
      return "저주 시작";
    case "zh":
      return "开始诅咒";
    default:
      return "START CURSE";
  }
}

export function getCursePresentation(curse: CurseType): CursePresentation {
  const details = CURSE_DETAILS[curse];
  const theme = CURSE_THEMES[curse];
  const artId = CURSE_ART_IDS[curse] ?? curse;

  return {
    ...theme,
    title: details.title,
    story: details.story,
    stats: details.stats,
    artPath: `/assets/curses/${artId}.png`, // The shipped curse art pack currently uses PNG files in public/assets/curses.
  };
}
