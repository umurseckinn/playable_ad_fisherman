import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { X } from "lucide-react";
import { AchievementManager, type AchievementState } from "@/managers/AchievementManager";
import { useTranslation } from "@/lib/i18n";

const CATEGORY_LABELS = {
  fish: "Fish",
  boat: "Boats",
  upgrade: "Upgrades",
  level: "Levels",
  combo: "Combo",
  booster: "Boosters",
  curse: "Curses",
  score: "Score",
  secret: "Secret",
} as const;

const DATE_LOCALE_MAP = {
  en: "en-US",
  tr: "tr-TR",
  es: "es-ES",
  zh: "zh-CN",
  "pt-br": "pt-BR",
  ja: "ja-JP",
  ko: "ko-KR",
  de: "de-DE",
  fr: "fr-FR",
  it: "it-IT",
  ru: "ru-RU",
} as const;

type CategoryKey = keyof typeof CATEGORY_LABELS;

export default function Achievements() {
  const [, setLocation] = useLocation();
  const { t, currentLanguage } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("fish");
  const [achievements, setAchievements] = useState<AchievementState[]>([]);
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementState | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => setAchievements(AchievementManager.getInstance().getAll());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const totalUnlocked = useMemo(
    () => achievements.filter((achievement) => achievement.unlocked).length,
    [achievements]
  );
  const progressPercent = achievements.length > 0 ? (totalUnlocked / achievements.length) * 100 : 0;
  const roundedProgressPercent = Math.round(progressPercent);

  const achievementsByCategory = useMemo(
    () =>
      (Object.keys(CATEGORY_LABELS) as CategoryKey[]).reduce<Record<CategoryKey, AchievementState[]>>((acc, category) => {
        acc[category] = achievements.filter((achievement) => achievement.category === category);
        return acc;
      }, {} as Record<CategoryKey, AchievementState[]>),
    [achievements]
  );

  const handleCategoryChange = (category: CategoryKey) => {
    setActiveCategory(category);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatUnlockDate = (timestamp?: number) => {
    if (!timestamp) return null;
    return new Date(timestamp).toLocaleDateString(DATE_LOCALE_MAP[currentLanguage], {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getLocalizedTitle = (achievement: AchievementState) =>
    t(`achievements.items.${achievement.id}.title`, achievement.title);

  const getLocalizedDescription = (achievement: AchievementState) =>
    t(`achievements.items.${achievement.id}.description`, achievement.description);

  useEffect(() => {
    if (!selectedAchievement) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAchievement(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAchievement]);

  const selectedIsHiddenSecret = selectedAchievement ? selectedAchievement.isSecret && !selectedAchievement.unlocked : false;
  const selectedTitle = selectedAchievement
    ? selectedIsHiddenSecret
      ? "???"
      : getLocalizedTitle(selectedAchievement)
    : "";
  const selectedDescription = selectedAchievement
    ? selectedIsHiddenSecret
      ? t("achievements.ui.secret_locked_hint", "Unlock this achievement to reveal its details.")
      : getLocalizedDescription(selectedAchievement)
    : "";
  const selectedProgress = selectedAchievement?.progress ?? 0;
  const selectedTarget = selectedAchievement?.target ?? 0;
  const selectedBoundedProgress =
    selectedTarget > 0 ? Math.min(selectedProgress, selectedTarget) : 0;
  const selectedProgressValue =
    selectedTarget > 0 ? Math.min(100, (selectedBoundedProgress / selectedTarget) * 100) : 0;
  const selectedUnlockDate = selectedAchievement ? formatUnlockDate(selectedAchievement.unlockedAt) : null;
  const selectedCategoryLabel = selectedAchievement
    ? t(
        `achievements.categories.${selectedAchievement.category}`,
        CATEGORY_LABELS[selectedAchievement.category]
      )
    : "";

  return (
    <>
      <div
        className="fixed inset-0 z-[140] overflow-hidden font-sans text-[#F5C842]"
        style={{
          background: "linear-gradient(180deg, rgba(5,11,24,0.78) 0%, rgba(7,16,31,0.9) 100%)",
          paddingTop: "max(12px, calc(env(safe-area-inset-top, 0px) + 12px))",
          paddingRight: "max(12px, calc(env(safe-area-inset-right, 0px) + 12px))",
          paddingBottom: "max(12px, calc(env(safe-area-inset-bottom, 0px) + 12px))",
          paddingLeft: "max(12px, calc(env(safe-area-inset-left, 0px) + 12px))",
        }}
      >
        <button
          type="button"
          aria-label={t("common.close", "Close")}
          className="absolute inset-0 h-full w-full cursor-default bg-transparent"
          onClick={() => setLocation("/")}
        />
        <style>{`
        .achievements-scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .achievements-scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        `}</style>
        <div className="relative mx-auto flex h-full w-full max-w-md items-center justify-center md:max-w-[980px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="achievements-title"
            className="relative z-[1] flex w-full max-w-md flex-col overflow-hidden rounded-[28px] border border-[rgba(245,200,66,0.45)] shadow-[0_28px_70px_rgba(0,0,0,0.45)] md:max-w-[980px] md:rounded-[34px]"
            style={{
              height: "min(860px, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 24px))",
              backgroundImage: "url('/assets/achievement_background.png')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="relative z-10 overflow-hidden border-b border-black/10 px-4 pb-3 pt-4 sm:px-5">
              <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(245,200,66,0.22),transparent_72%)]" />
              <div className="relative flex items-center justify-center">
                <h1 id="achievements-title" className="text-center text-[2rem] font-black uppercase tracking-[0.08em] text-black sm:text-[2.2rem]">
                  {t("achievements.ui.title", "Achievements")}
                </h1>
              <button
                type="button"
                onClick={() => setLocation("/")}
                className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 shrink-0 items-center justify-center rounded-full bg-black text-[#F5C842] transition-transform active:scale-95"
                aria-label={t("common.close", "Close")}
              >
                <X className="h-5 w-5" />
              </button>
              </div>

              <div className="relative mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[rgba(245,200,66,0.35)] bg-black px-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-[#F5C842]">
                    {t("achievements.ui.summary", "{unlocked} / {total} tamamlandı", {
                      unlocked: totalUnlocked,
                      total: achievements.length,
                    })}
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${progressPercent}%`,
                        background: "linear-gradient(90deg, #F5C842, #FF9500)",
                        transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
                      }}
                    />
                  </div>
                </div>
                <div className="shrink-0 rounded-full bg-[#F5C842] px-3 py-1 text-xs font-bold text-[#1a1a2e]">
                %{roundedProgressPercent}
                </div>
              </div>

              <div className="achievements-scrollbar-hide mt-3 flex gap-2 overflow-x-auto pb-1 md:gap-3">
                {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((category) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryChange(category)}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-transform active:scale-[0.98] ${
                      activeCategory === category
                        ? "bg-[#F5C842] text-[#1a1a2e]"
                        : "bg-black text-[#F5C842]"
                    }`}
                  >
                    {t(`achievements.categories.${category}`, CATEGORY_LABELS[category])}
                  </button>
                ))}
              </div>
            </div>

            <div
              ref={scrollRef}
              className={`relative z-10 min-h-0 flex-1 overflow-x-hidden px-4 pb-4 pt-3 sm:px-5 ${selectedAchievement ? "overflow-y-hidden" : "overflow-y-auto"}`}
            >
            {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((category) => (
              <div
                key={category}
                className={`${activeCategory === category ? "grid gap-3 md:grid-cols-2" : "hidden"}`}
                aria-hidden={activeCategory !== category}
              >
                {achievementsByCategory[category].map((achievement) => {
                  const isHiddenSecret = achievement.isSecret && !achievement.unlocked;
                  const progress = achievement.progress ?? 0;
                  const target = achievement.target ?? 0;
                  const boundedProgress = target > 0 ? Math.min(progress, target) : 0;
                  const progressValue = target > 0 ? Math.min(100, (boundedProgress / target) * 100) : 0;
                  const unlockDate = formatUnlockDate(achievement.unlockedAt);

                  return (
                    <button
                      key={achievement.id}
                      type="button"
                      onClick={() => setSelectedAchievement(achievement)}
                      className={`w-full cursor-pointer rounded-2xl border px-3 py-3 text-left transition-transform duration-150 active:scale-[0.98] ${
                        achievement.unlocked
                          ? "border-[rgba(245,200,66,0.5)] bg-black"
                          : "border-black/90 bg-black"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/8">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                              achievement.unlocked ? "bg-[rgba(245,200,66,0.2)]" : "bg-white/6"
                            }`}
                          >
                            <span
                              className={`${isHiddenSecret ? "text-lg opacity-40" : "text-xl"}`}
                              aria-hidden="true"
                            >
                              {isHiddenSecret ? "🔒" : achievement.icon}
                            </span>
                          </div>
                          {achievement.unlocked && (
                            <div className="absolute -bottom-[3px] -right-[3px] flex h-[14px] w-[14px] items-center justify-center rounded-full bg-[#F5C842] text-[8px] font-extrabold text-[#1a1a2e]">
                              ✓
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-bold leading-tight text-[#F5C842] sm:text-sm">
                            <span className={achievement.unlocked ? "text-[#F5C842]" : "text-[#D4AF37]"}>
                              {isHiddenSecret ? "???" : getLocalizedTitle(achievement)}
                            </span>
                          </div>

                          {!isHiddenSecret && (
                            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#D4AF37] sm:text-xs">
                              {getLocalizedDescription(achievement)}
                            </p>
                          )}

                          {target > 0 && !isHiddenSecret && (
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="h-[3px] flex-1 overflow-hidden rounded-[2px] bg-white/10">
                                <div
                                  className="h-full rounded-[2px] bg-[#F5C842]"
                                  style={{
                                    width: `${progressValue}%`,
                                    transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
                                  }}
                                />
                              </div>
                              <span className="shrink-0 text-[10px] text-[#F5C842] sm:text-[11px]">
                                {boundedProgress} / {target}
                              </span>
                            </div>
                          )}

                          {achievement.unlocked && unlockDate && (
                            <div className="mt-[3px] text-[10px] text-[#F5C842] sm:text-[11px]">
                              {unlockDate}
                            </div>
                          )}
                        </div>

                        {achievement.unlocked && (
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5C842] text-xs font-extrabold text-[#1a1a2e]">
                            ✓
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ))}
            </div>
          </div>
        </div>
      </div>
      {selectedAchievement && (
        <div
          className="fixed inset-0 z-[120] overflow-y-auto bg-black/72 backdrop-blur-md"
          onClick={() => setSelectedAchievement(null)}
          style={{
            paddingTop: "max(16px, calc(env(safe-area-inset-top, 0px) + 16px))",
            paddingRight: "max(16px, calc(env(safe-area-inset-right, 0px) + 16px))",
            paddingBottom: "max(16px, calc(env(safe-area-inset-bottom, 0px) + 16px))",
            paddingLeft: "max(16px, calc(env(safe-area-inset-left, 0px) + 16px))",
          }}
        >
          <div className="mx-auto flex min-h-full w-full max-w-md items-start justify-center md:max-w-[760px]">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="achievement-detail-title"
              onClick={(event) => event.stopPropagation()}
              className="flex w-full flex-col overflow-hidden rounded-[30px] border border-[rgba(245,200,66,0.35)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(247,244,235,0.98)_100%)] shadow-[0_26px_60px_rgba(0,0,0,0.5)]"
              style={{
                maxHeight:
                  "min(760px, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 32px))",
              }}
            >
              <div className="relative overflow-hidden border-b border-black/10 px-5 pb-5 pt-5">
                <div className="absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(245,200,66,0.22),transparent_72%)]" />
                <button
                  type="button"
                  onClick={() => setSelectedAchievement(null)}
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black text-[#F5C842] transition-transform active:scale-95"
                  aria-label={t("common.close", "Close")}
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="relative flex items-start gap-4 pr-12">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[rgba(245,200,66,0.12)] text-4xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                    {selectedIsHiddenSecret ? "🔒" : selectedAchievement.icon}
                  </div>
                  <div className="min-w-0 flex-1 pt-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-black px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F5C842]">
                        {selectedCategoryLabel}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                          selectedAchievement.unlocked
                            ? "bg-black text-[#F5C842]"
                            : "bg-black text-[#D4AF37]"
                        }`}
                      >
                        {selectedAchievement.unlocked
                          ? t("achievements.ui.unlocked", "Unlocked")
                          : t("achievements.ui.in_progress", "In progress")}
                      </span>
                    </div>
                    <h2 id="achievement-detail-title" className="text-xl font-bold leading-tight text-[#F5C842]">
                      {selectedTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#D4AF37]">
                      {selectedDescription}
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-y-auto px-5 py-5">
                {selectedTarget > 0 && !selectedIsHiddenSecret && (
                  <div className="rounded-2xl border border-[rgba(245,200,66,0.35)] bg-black p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#F5C842]">
                        {t("achievements.ui.progress", "Progress")}
                      </span>
                      <span className="text-sm font-semibold text-[#F5C842]">
                        {selectedBoundedProgress} / {selectedTarget}
                      </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#F5C842,#FF9500)]"
                        style={{ width: `${selectedProgressValue}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-4 grid gap-3">
                  <div className="rounded-2xl border border-[rgba(245,200,66,0.35)] bg-black px-4 py-3">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F5C842]">
                      {t("achievements.ui.status", "Status")}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#F5C842]">
                      {selectedAchievement.unlocked
                        ? t("achievements.ui.status_unlocked", "Achievement unlocked")
                        : t("achievements.ui.status_locked", "Not unlocked yet")}
                    </div>
                  </div>

                  {selectedAchievement.unlocked && selectedUnlockDate && (
                    <div className="rounded-2xl border border-[rgba(245,200,66,0.35)] bg-black px-4 py-3">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F5C842]">
                        {t("achievements.ui.unlocked_on", "Unlocked on")}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-[#F5C842]">
                        {selectedUnlockDate}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-black/10 px-5 pb-5 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedAchievement(null)}
                  className="w-full rounded-2xl bg-[#F5C842] px-4 py-3 text-sm font-bold text-[#1a1a2e] transition-transform active:scale-[0.98]"
                >
                  {t("common.close", "Close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
