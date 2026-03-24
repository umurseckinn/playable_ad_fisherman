import { ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AutoShrinkText } from "@/components/ui/AutoShrinkText";
import { t } from "@/lib/i18n";
import { getGameOverTheme, type GameOverScenario } from "@/components/game-over-theme";

type ContinueScenario = Extract<GameOverScenario, "rod_broken" | "storage_full">;

interface AdFreeContinueModalProps {
  isOpen: boolean;
  scenario: ContinueScenario;
  hasFullRefresh: boolean;
  hasScenarioRefresh: boolean;
  instantContinueRemaining: number;
  onUseFullRefresh: () => void;
  onUseScenarioRefresh: () => void;
  onUseInstantContinue: () => void;
  onGiveUp: () => void;
}

function RescueOption({
  title,
  badge,
  accent,
  onClick,
}: {
  title: string;
  badge: string;
  accent: "gold" | "cyan" | "green";
  onClick: () => void;
}) {
  const palette =
    accent === "cyan"
      ? {
          bg: "linear-gradient(135deg, rgba(8,47,73,0.96), rgba(14,116,144,0.9))",
          border: "1px solid rgba(103,232,249,0.36)",
          badgeBg: "rgba(103,232,249,0.18)",
          badgeText: "#cffafe",
        }
      : accent === "green"
        ? {
            bg: "linear-gradient(135deg, rgba(20,83,45,0.96), rgba(22,163,74,0.9))",
            border: "1px solid rgba(134,239,172,0.34)",
            badgeBg: "rgba(134,239,172,0.18)",
            badgeText: "#dcfce7",
          }
        : {
            bg: "linear-gradient(135deg, rgba(133,77,14,0.98), rgba(245,158,11,0.92))",
            border: "1px solid rgba(253,224,71,0.36)",
            badgeBg: "rgba(253,224,71,0.18)",
            badgeText: "#fef3c7",
          };

  return (
    <Button
      onClick={onClick}
      className="h-auto w-full justify-start rounded-[22px] px-4 py-4 text-left text-white hover:brightness-105"
      style={{
        background: palette.bg,
        border: palette.border,
        boxShadow: "0 14px 30px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      <div className="w-full">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-black leading-5 text-white">
              <AutoShrinkText maxFontSize={16}>{title}</AutoShrinkText>
            </div>
          </div>
          <div
            className="shrink-0 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em]"
            style={{ background: palette.badgeBg, color: palette.badgeText }}
          >
            {badge}
          </div>
        </div>
      </div>
    </Button>
  );
}

export function AdFreeContinueModal({
  isOpen,
  scenario,
  hasFullRefresh,
  hasScenarioRefresh,
  instantContinueRemaining,
  onUseFullRefresh,
  onUseScenarioRefresh,
  onUseInstantContinue,
  onGiveUp,
}: AdFreeContinueModalProps) {
  if (!isOpen) return null;

  const theme = getGameOverTheme(scenario);
  const scenarioTitle =
    scenario === "rod_broken"
      ? t("ui.ad_free_scenario_refresh_title_rod", "Full Hook Restore")
      : t("ui.ad_free_scenario_refresh_title_storage", "Full Storage Restore");
  const instantTitle =
    scenario === "rod_broken"
      ? t("ui.ad_free_quick_save_title_rod", "Instant Hook Save")
      : t("ui.ad_free_quick_save_title_storage", "Instant Storage Save");

  return (
    <div className="absolute inset-0 z-[600] flex items-center justify-center bg-black/85 p-6 backdrop-blur-md">
      <div
        className={`relative flex w-full max-w-sm flex-col gap-5 overflow-hidden rounded-[32px] border-4 p-6 shadow-2xl ${theme.cardBorder}`}
        style={{
          background: "linear-gradient(180deg, rgba(2,6,23,0.98) 0%, rgba(15,23,42,0.98) 55%, rgba(2,6,23,0.98) 100%)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.58)",
        }}
      >
        <div className={`pointer-events-none absolute -right-12 -top-10 h-36 w-36 rounded-full blur-3xl opacity-70 ${theme.glow}`} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />

        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-28 w-full items-center justify-center">
            <img
              src={theme.image}
              alt={theme.type}
              className="h-full object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.45)]"
              style={{ transform: `rotate(${theme.rotate}deg) scale(${theme.scale})` }}
            />
          </div>

          <div className="flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-amber-200">
            <ShieldCheck className="h-4 w-4" />
            {t("ui.ad_free_owned_badge", "AD-FREE RESCUE")}
          </div>

          <h2 className="mt-3 text-2xl font-display font-bold text-white">
            <AutoShrinkText maxFontSize={24}>
              {t("ui.ad_free_continue_title", "Choose Your Premium Rescue")}
            </AutoShrinkText>
          </h2>
          <p className="mt-2 text-sm font-medium text-slate-300">
            {t(
              "ui.ad_free_continue_subtitle",
              "You own Ad-Free, so this run still has premium recovery options before the normal ad popup returns."
            )}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {hasFullRefresh ? (
            <RescueOption
              title={t("ui.ad_free_full_refresh_title", "Full Run Refresh")}
              badge={t("ui.ad_free_one_time", "1x RUN")}
              accent="gold"
              onClick={onUseFullRefresh}
            />
          ) : null}

          {hasScenarioRefresh ? (
            <RescueOption
              title={scenarioTitle}
              badge={t("ui.ad_free_one_time", "1x RUN")}
              accent="cyan"
              onClick={onUseScenarioRefresh}
            />
          ) : null}

          {instantContinueRemaining > 0 ? (
            <RescueOption
              title={instantTitle}
              badge={t("ui.ad_free_uses_left", "{count} LEFT", { count: instantContinueRemaining })}
              accent="green"
              onClick={onUseInstantContinue}
            />
          ) : null}
        </div>

        <Button
          onClick={onGiveUp}
          variant="ghost"
          className="mt-1 h-11 rounded-2xl border border-red-400/20 text-sm font-bold text-red-300 hover:bg-red-500/10 hover:text-red-200"
        >
          <Zap className="mr-2 h-4 w-4" />
          <AutoShrinkText maxFontSize={14}>
            {t("ui.give_up", "Give Up (End Journey)")}
          </AutoShrinkText>
        </Button>
      </div>
    </div>
  );
}
