import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AutoShrinkText } from "@/components/ui/AutoShrinkText";
import { t } from "@/lib/i18n";
import { getGameOverTheme, type GameOverScenario } from "@/components/game-over-theme";

interface GameOverContinueModalProps {
  isOpen: boolean;
  scenario: Extract<GameOverScenario, "rod_broken" | "storage_full">;
  showGetAdFree?: boolean;
  onGetAdFree?: () => void;
  onWatchAd: () => void;
  onGiveUp: () => void;
}

export function GameOverContinueModal({
  isOpen,
  scenario,
  showGetAdFree = false,
  onGetAdFree,
  onWatchAd,
  onGiveUp,
}: GameOverContinueModalProps) {
  if (!isOpen) return null;

  const theme = getGameOverTheme(scenario);
  const message =
    scenario === "rod_broken"
      ? t(
          "ui.continue_offer_rod_broken",
          "Watch an ad to get 1 extra hook and continue your journey."
        )
      : t(
          "ui.continue_offer_storage_full",
          "Watch an ad to relieve your latest storage load and continue your journey."
        );

  return (
    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md z-[590] flex items-center justify-center animate-in fade-in duration-300 p-6">
      <div
        className={`bg-white rounded-[32px] w-full max-w-sm p-8 shadow-2xl flex flex-col gap-6 border-4 relative overflow-hidden ${theme.cardBorder}`}
      >
        <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none ${theme.glow}`} />

        <div className="flex flex-col items-center text-center gap-4">
          <div className="h-32 w-full flex items-center justify-center">
            <img
              src={theme.image}
              alt={theme.type}
              className="h-full object-contain drop-shadow-[0_16px_18px_rgba(15,23,42,0.25)]"
              style={{ transform: `rotate(${theme.rotate}deg) scale(${theme.scale})` }}
            />
          </div>

          <div>
            <div className={`text-xs font-black uppercase tracking-[0.3em] ${theme.accent}`}>
              {t("ui.continue_journey_title", "Continue Journey")}
            </div>
            <h2 className="text-2xl font-display font-bold text-slate-800 mt-2">
              <AutoShrinkText maxFontSize={24}>{theme.title}</AutoShrinkText>
            </h2>
            <p className="text-slate-500 text-sm mt-2 font-medium">{message}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {showGetAdFree && onGetAdFree ? (
            <Button
              onClick={onGetAdFree}
              className="w-full py-7 text-lg font-bold rounded-2xl flex items-center justify-center gap-3 shadow-lg border border-amber-300/30"
              style={{
                background: "linear-gradient(135deg, #facc15, #f59e0b)",
                color: "#111827",
                boxShadow: "0 16px 28px rgba(245,158,11,0.28)",
              }}
            >
              <img src="/assets/store/ad_free.png" alt="Ad Free" className="w-6 h-6 object-contain" />
              <AutoShrinkText maxFontSize={18}>{t("ui.get_ad_free", "Get Ad-Free")}</AutoShrinkText>
            </Button>
          ) : null}

          <Button
            onClick={onWatchAd}
            className="w-full py-7 text-lg font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-purple-200"
          >
            <Play className="w-5 h-5 fill-current" />
            <AutoShrinkText maxFontSize={18}>{t("ui.watch_ad_continue", "Watch Ad")}</AutoShrinkText>
          </Button>

          <Button
            onClick={onGiveUp}
            variant="ghost"
            className="w-full py-4 text-red-500 font-bold hover:text-red-700 hover:bg-red-50 rounded-2xl"
          >
            <AutoShrinkText maxFontSize={14}>{t("ui.give_up", "Give Up (End Journey)")}</AutoShrinkText>
          </Button>
        </div>
      </div>
    </div>
  );
}
