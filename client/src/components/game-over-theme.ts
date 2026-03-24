import { t } from "@/lib/i18n";

export type GameOverScenario = "default" | "rod_broken" | "storage_full" | "out_of_fuel";

export function getGameOverTheme(scenario: GameOverScenario) {
  switch (scenario) {
    case "rod_broken":
      return {
        type: "ROD_BROKEN",
        title: t("ui.rod_broken_title", "Oh snap! Rod Broken!"),
        image: "/assets/game_over/ROD_BROKEN.png",
        color: "from-orange-400 to-red-600",
        btn: "bg-orange-500 hover:bg-orange-600 shadow-orange-900/50",
        scale: 1.5,
        rotate: 90,
        cardBorder: "border-orange-100",
        glow: "bg-orange-50",
        accent: "text-orange-600",
      };
    case "storage_full":
      return {
        type: "STORAGE_FULL_SUNK",
        title: t("ui.boat_sunk_title", "Overweight! Boat Sunk!"),
        image: "/assets/game_over/STORAGE_FULL_SUNK.png",
        color: "from-cyan-400 to-blue-600",
        btn: "bg-cyan-500 hover:bg-cyan-600 shadow-cyan-900/50",
        scale: 1.9,
        rotate: 0,
        cardBorder: "border-cyan-100",
        glow: "bg-cyan-50",
        accent: "text-cyan-600",
      };
    case "out_of_fuel":
      return {
        type: "OUT_OF_FUEL",
        title: t("ui.out_of_fuel_title", "Stranded! Out of Fuel!"),
        image: "/assets/game_over/OUT_OF_FUEL.png",
        color: "from-red-400 to-yellow-600",
        btn: "bg-red-500 hover:bg-red-600 shadow-red-900/50",
        scale: 1.8,
        rotate: 0,
        cardBorder: "border-red-100",
        glow: "bg-red-50",
        accent: "text-red-600",
      };
    default:
      return {
        type: "DEFAULT",
        title: t("common.game_over", "Game Over"),
        image: "/assets/game_over/ROD_BROKEN.png",
        color: "from-slate-400 to-slate-600",
        btn: "bg-primary hover:bg-primary/90 shadow-slate-900/50",
        scale: 1,
        rotate: 0,
        cardBorder: "border-slate-200",
        glow: "bg-slate-100",
        accent: "text-slate-700",
      };
  }
}
