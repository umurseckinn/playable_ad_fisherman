import { Lock, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { type DailyReward, type DailyRewardType } from "@/constants/dailyRewards";
import { type ClaimResult } from "@/managers/DailyRewardManager";
import { VEHICLES } from "@/game/vehicles";
import { useTranslation } from "@/lib/i18n";

interface DailyRewardModalProps {
  onClaim: () => ClaimResult;
  onClose: () => void;
  currentDay: number;
  currentReward: DailyReward;
  allRewards: DailyReward[];
}

function getRewardVisual(reward: DailyRewardType): {
  imageSrc: string;
  label: string;
  detailKey: string;
  extraCount?: number;
} {
  if (reward.type === "coin") {
    return {
      imageSrc: "/assets/environment/gold_doubloon.png",
      label: `+ ${reward.amount}`,
      detailKey: "gold_doubloons",
    };
  }

  if (reward.type === "booster") {
    const boosterMap = {
      harpoon: { imageSrc: "/assets/boosters/in_game_harpoon.png", label: `${reward.amount}x Harpoon`, detailKey: "precision_booster" },
      net: { imageSrc: "/assets/boosters/net.png", label: `${reward.amount}x Net`, detailKey: "wide_catch_booster" },
      tnt: { imageSrc: "/assets/boosters/tnt.png", label: `${reward.amount}x TNT`, detailKey: "blast_booster" },
      anchor: { imageSrc: "/assets/boosters/the_anchor.png", label: `${reward.amount}x Anchor`, detailKey: "stability_booster" },
    } as const;
    return boosterMap[reward.booster];
  }

  if (reward.type === "pass_card") {
    return {
      imageSrc: "/assets/pass_card.png",
      label: `${reward.amount}x Pass Card`,
      detailKey: "pass_card_detail",
    };
  }

  if (reward.type === "ad_free") {
    return {
      imageSrc: "/assets/store/ad_free.png",
      label: `${reward.hours}h Ad-Free`,
      detailKey: "ad_free_detail",
    };
  }

  if (reward.type === "boat") {
    const vehicleName = VEHICLES.find((vehicle) => vehicle.id === reward.vehicleId)?.name ?? "The Motor Cruiser";
    return {
      imageSrc: "/assets/fisherman_and_boat/the_motor_cruiser.png",
      label: vehicleName,
      detailKey: "boat_unlock_detail",
    };
  }

  const [firstReward] = reward.rewards;
  const primaryVisual = getRewardVisual(firstReward);
  return {
    ...primaryVisual,
    label: primaryVisual.label,
    detailKey: "bundle_detail",
    extraCount: Math.max(0, reward.rewards.length - 1),
  };
}

function getRewardLabel(
  reward: DailyRewardType,
  t: (keyPath: string, defaultValue?: any, variables?: Record<string, string | number>) => any
): string {
  if (reward.type === "coin") {
    return `+ ${reward.amount}`;
  }

  if (reward.type === "booster") {
    return t("ui.daily_rewards.booster_label", "{amount}x {booster}", {
      amount: reward.amount,
      booster: t(`common.${reward.booster === "anchor" ? "anchor_booster" : reward.booster}`, reward.booster),
    });
  }

  if (reward.type === "pass_card") {
    return t("ui.daily_rewards.pass_card_label", "{amount}x Pass Card", { amount: reward.amount });
  }

  if (reward.type === "ad_free") {
    return t("ui.daily_rewards.ad_free_label", "{hours}h Ad-Free", { hours: reward.hours });
  }

  if (reward.type === "boat") {
    return VEHICLES.find((vehicle) => vehicle.id === reward.vehicleId)?.name ?? "The Motor Cruiser";
  }

  return getRewardLabel(reward.rewards[0], t);
}

function getCellShellStyle(reward: DailyReward): React.CSSProperties | undefined {
  if (reward.ultra) {
    return {
      background: "linear-gradient(135deg, rgba(255,87,34,0.95), rgba(255,149,0,0.95))",
      padding: "1.5px",
      borderRadius: "12px",
      width: "46px",
      height: "46px",
    };
  }

  if (reward.milestone) {
    return {
      border: "1.5px solid rgba(245,200,66,0.5)",
      borderRadius: "12px",
      width: "46px",
      height: "46px",
    };
  }

  return undefined;
}

function getCellInnerStyle(status: "past" | "current" | "future"): React.CSSProperties {
  if (status === "past") {
    return {
      background: "rgba(245,200,66,0.15)",
      color: "#F5C842",
    };
  }

  if (status === "current") {
    return {
      background: "linear-gradient(135deg, #F5C842, #FF9500)",
      color: "#1a1a2e",
      boxShadow: "0 4px 16px rgba(245,200,66,0.4)",
    };
  }

  return {
    background: "rgba(255,255,255,0.05)",
    color: "rgba(255,255,255,0.3)",
  };
}

export function DailyRewardModal({
  onClaim,
  onClose,
  currentDay,
  currentReward,
  allRewards,
}: DailyRewardModalProps) {
  const { t } = useTranslation();
  const [isClaiming, setIsClaiming] = useState(false);
  const [hasClaimed, setHasClaimed] = useState(false);
  const [selectedDay, setSelectedDay] = useState(currentReward.day);
  const [claimedRewardDay, setClaimedRewardDay] = useState<number | null>(null);

  const highlightedDay = hasClaimed ? 0 : Math.min(30, currentDay + 1);
  const claimedDayCount = hasClaimed ? claimedRewardDay ?? currentDay : currentDay;
  const newlyClaimedDay = hasClaimed ? claimedRewardDay ?? 0 : 0;
  const previewReward = useMemo(
    () => allRewards.find((reward) => reward.day === selectedDay) ?? currentReward,
    [allRewards, currentReward, selectedDay]
  );
  const rewardVisual = useMemo(() => getRewardVisual(previewReward.reward), [previewReward.reward]);
  const isPreviewLocked = !hasClaimed && previewReward.day > highlightedDay;
  const rewardDetail =
    rewardVisual.detailKey === "bundle_detail"
      ? t("ui.daily_rewards.bundle_detail", "{count} reward bundle", { count: previewReward.reward.type === "multi" ? previewReward.reward.rewards.length : 1 })
      : t(`ui.daily_rewards.${rewardVisual.detailKey}`, rewardVisual.detailKey);
  const rewardLabel = getRewardLabel(previewReward.reward, t);

  useEffect(() => {
    if (hasClaimed) return;
    setSelectedDay(currentReward.day);
  }, [currentReward.day, hasClaimed]);

  useEffect(() => {
    if (!hasClaimed) return;
    const timeout = window.setTimeout(() => onClose(), 1200);
    return () => window.clearTimeout(timeout);
  }, [hasClaimed, onClose]);

  const handleClaim = () => {
    if (isClaiming || hasClaimed) return;

    const claimedDay = currentReward.day;
    const result = onClaim();
    if (result === "claimed") {
      setClaimedRewardDay(claimedDay);
      setSelectedDay(claimedDay);
      setHasClaimed(true);
      setIsClaiming(true);
      window.setTimeout(() => setIsClaiming(false), 300);
      return;
    }

    if (result === "already_claimed") {
      onClose();
    }
  };

  const claimButtonLabel = hasClaimed
    ? t("ui.daily_rewards.claimed_button", "REWARD CLAIMED")
    : previewReward.day !== currentReward.day
      ? t("ui.daily_rewards.claim_day", "CLAIM DAY {day} REWARD →", { day: currentReward.day })
      : t("ui.daily_rewards.claim", "CLAIM REWARD →");

  return (
    <div
      className="fixed inset-0 z-[600] flex items-start justify-center overflow-y-auto p-4 sm:py-6"
      style={{
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(12px)",
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !hasClaimed) {
          onClose();
        }
      }}
    >
      <style>{`
        @keyframes dailyRewardCardEnter {
          from {
            opacity: 0;
            transform: translateY(60px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes dailyRewardPulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }

        .daily-reward-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .daily-reward-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <div
        className="relative my-auto w-[min(92vw,430px)] overflow-hidden border font-sans text-white shadow-[0_28px_80px_rgba(0,0,0,0.45)]"
        style={{
          background: "linear-gradient(160deg, #0d1f3c 0%, #1a0d2e 100%)",
          borderColor: "rgba(255,255,255,0.12)",
          borderRadius: "30px",
          animation: "dailyRewardCardEnter 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(circle at top, rgba(255,255,255,0.14), transparent 40%), radial-gradient(circle at bottom right, rgba(245,200,66,0.15), transparent 35%)",
          }}
        />

        <div className="relative z-10 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="text-[38px] leading-none">🔥</div>
                <div>
                  <div
                    className="text-[26px] font-extrabold uppercase tracking-[0.05em] font-display leading-none"
                    style={{ color: "#F5C842" }}
                  >
                    {t("ui.daily_rewards.day", "DAY {day}", { day: previewReward.day })}
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.18em]" style={{ color: "rgba(255,255,255,0.55)" }}>
                    {t("ui.daily_rewards.title", "Daily Login Reward")}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={t("ui.daily_rewards.close_aria", "Close daily reward")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="mt-4 grid grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-[24px] border border-white/10 bg-white/[0.04] p-3"
            style={{
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 30px rgba(0,0,0,0.18)",
            }}
          >
            <div
              className={`relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-[18px] ${
                isClaiming && !isPreviewLocked ? "animate-[dailyRewardPulse_0.3s_ease-in-out]" : ""
              }`}
              style={{
                background: isPreviewLocked ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.12)",
                opacity: isPreviewLocked ? 0.96 : 1,
              }}
            >
              <img
                src={rewardVisual.imageSrc}
                alt={rewardVisual.label}
                className="max-h-[88px] max-w-[88px] object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
              />
              {typeof rewardVisual.extraCount === "number" && rewardVisual.extraCount > 0 && (
                <div
                  className="absolute bottom-2 right-2 rounded-full px-2 py-1 text-[10px] font-black"
                  style={{
                    background: "linear-gradient(135deg, #F5C842, #FF9500)",
                    color: "#1a1a2e",
                  }}
                >
                  +{rewardVisual.extraCount}
                </div>
              )}
              {isPreviewLocked && (
                <>
                  <div className="absolute inset-0 bg-slate-950/32" />
                  <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/70 px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-white">
                    <Lock className="h-3 w-3" />
                    {t("ui.daily_rewards.locked_badge", "Locked")}
                  </div>
                </>
              )}
            </div>

            <div className="min-w-0 text-left">
              <div className="text-[12px] font-black uppercase tracking-[0.18em] text-white/45">
                {isPreviewLocked
                  ? t("ui.daily_rewards.preview_label", "Preview Reward")
                  : previewReward.day <= claimedDayCount
                    ? t("ui.daily_rewards.claimed_label", "Claimed Reward")
                    : t("ui.daily_rewards.available_label", "Available Reward")}
              </div>
              <div className="mt-2 text-[22px] font-extrabold leading-tight" style={{ color: "#F5C842" }}>
                {rewardLabel}
              </div>
              <div className="mt-1 text-sm leading-snug text-white/72">
                {rewardDetail}
              </div>
              <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs leading-snug text-white/70">
                {isPreviewLocked
                  ? t(
                      "ui.daily_rewards.locked_message",
                      "Unlocks on day {day}. You can inspect it now, but it stays locked until your streak reaches that day.",
                      { day: previewReward.day }
                    )
                  : previewReward.day <= claimedDayCount
                    ? t("ui.daily_rewards.claimed_message", "Day {day} has already been secured in your streak.", {
                        day: previewReward.day,
                      })
                    : t("ui.daily_rewards.today_message", "Today you can claim day {day} and keep the streak moving.", {
                        day: currentReward.day,
                      })}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="text-[11px] font-black uppercase tracking-[0.18em] text-white/45">
              {t("ui.daily_rewards.calendar", "Reward Calendar")}
            </div>
            <div className="text-[11px] text-white/55">
              {t("ui.daily_rewards.tap_to_preview", "Tap any day to preview")}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2">
            {allRewards.map((reward) => {
              const status = reward.day <= claimedDayCount ? "past" : reward.day === highlightedDay ? "current" : "future";
              const shellStyle = getCellShellStyle(reward);
              const innerStyle = getCellInnerStyle(status);
              const isSelected = reward.day === selectedDay;
              const isLocked = !hasClaimed && reward.day > highlightedDay;
              const cellLabel = reward.day === newlyClaimedDay ? "✓" : reward.day;

              return (
                <div
                  key={reward.day}
                  className="flex h-[46px] w-[46px] items-center justify-center"
                  style={shellStyle}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDay(reward.day)}
                    className={`relative flex h-[46px] w-[46px] items-center justify-center rounded-[10px] text-sm font-black transition-all ${
                      isSelected ? "scale-[1.06]" : ""
                    } ${status === "current" ? "font-extrabold" : ""}`}
                    style={{
                      ...innerStyle,
                      width: "46px",
                      height: "46px",
                      opacity: status === "future" ? (isSelected ? 0.9 : 0.62) : 1,
                      boxShadow: isSelected
                        ? "0 0 0 2px rgba(255,255,255,0.22), 0 8px 18px rgba(0,0,0,0.24)"
                        : innerStyle.boxShadow,
                    }}
                  >
                    {isLocked && isSelected && (
                      <span className="absolute right-1 top-1 text-white/80">
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                    )}
                    {cellLabel}
                  </button>
                </div>
              );
            })}
          </div>

          {previewReward.day !== currentReward.day && !hasClaimed && (
            <div className="mt-3 text-center text-xs text-white/55">
              {t(
                "ui.daily_rewards.claim_hint",
                "Claim button still applies to today's reward: Day {day}.",
                { day: currentReward.day }
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handleClaim}
            disabled={hasClaimed}
            className="mt-6 flex h-14 w-full items-center justify-center rounded-2xl text-[17px] font-extrabold tracking-[0.03em] transition-transform active:scale-[0.97] disabled:cursor-default"
            style={{
              background: hasClaimed
                ? "linear-gradient(135deg, rgba(245,200,66,0.4) 0%, rgba(255,149,0,0.4) 100%)"
                : "linear-gradient(135deg, #F5C842 0%, #FF9500 100%)",
              color: "#1a1a2e",
              boxShadow: hasClaimed ? "none" : "0 16px 32px rgba(245,200,66,0.22)",
            }}
          >
            {claimButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
