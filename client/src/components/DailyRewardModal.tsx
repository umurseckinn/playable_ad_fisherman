import { Check, Lock, X } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useState } from "react";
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

type RewardVisual = {
  imageSrc: string;
  label: string;
  badgeText?: string;
  extraCount?: number;
};

type RewardCellStatus = "past" | "current" | "future";

function getRewardVisual(
  reward: DailyRewardType,
  t: (keyPath: string, defaultValue?: any, variables?: Record<string, string | number>) => any,
): RewardVisual {
  if (reward.type === "coin") {
    return {
      imageSrc: "/assets/environment/gold_doubloon.png",
      label: t("ui.daily_rewards.gold_doubloons", "Gold Doubloons"),
      badgeText: `+${reward.amount}`,
    };
  }

  if (reward.type === "booster") {
    const boosterMap = {
      harpoon: {
        imageSrc: "/assets/boosters/in_game_harpoon.png",
        label: t("common.harpoon", "Harpoon"),
      },
      net: {
        imageSrc: "/assets/boosters/net.png",
        label: t("common.net", "Net"),
      },
      tnt: {
        imageSrc: "/assets/boosters/tnt.png",
        label: t("common.tnt", "TNT"),
      },
      anchor: {
        imageSrc: "/assets/boosters/the_anchor.png",
        label: t("common.anchor_booster", "Anchor"),
      },
    } as const;

    return {
      ...boosterMap[reward.booster],
      badgeText: `${reward.amount}x`,
    };
  }

  if (reward.type === "pass_card") {
    return {
      imageSrc: "/assets/pass_card.webp",
      label: t("ui.daily_rewards.pass_card_label", "{amount}x Pass Card", { amount: reward.amount }),
      badgeText: `${reward.amount}x`,
    };
  }

  if (reward.type === "ad_free") {
    return {
      imageSrc: "/assets/store/ad_free.png",
      label: t("ui.daily_rewards.ad_free_label", "{hours}h Ad-Free", { hours: reward.hours }),
      badgeText: `${reward.hours}h`,
    };
  }

  if (reward.type === "boat") {
    const vehicle = VEHICLES.find((entry) => entry.id === reward.vehicleId);
    return {
      imageSrc: `/assets/fisherman_and_boat/${vehicle?.file ?? "the_motor_cruiser.png"}`,
      label: vehicle?.name ?? "The Motor Cruiser",
      badgeText: t("ui.daily_rewards.claimed_label", "Claimed Reward"),
    };
  }

  const [firstReward] = reward.rewards;
  const primaryReward = getRewardVisual(firstReward, t);
  return {
    ...primaryReward,
    extraCount: Math.max(0, reward.rewards.length - 1),
  };
}

function getCellFrameStyle(reward: DailyReward, status: RewardCellStatus) {
  if (status === "current") {
    return {
      background:
        "linear-gradient(145deg, rgba(255,215,118,0.95) 0%, rgba(255,154,37,0.98) 42%, rgba(137,61,10,0.98) 100%)",
      boxShadow:
        "0 0 0 1px rgba(255,231,168,0.9), 0 0 22px rgba(255,163,54,0.36), inset 0 1px 0 rgba(255,250,214,0.72)",
    } satisfies CSSProperties;
  }

  if (reward.ultra) {
    return {
      background:
        "linear-gradient(145deg, rgba(255,224,146,0.95) 0%, rgba(179,113,36,0.96) 35%, rgba(74,33,12,0.98) 100%)",
      boxShadow: "0 0 0 1px rgba(255,229,160,0.7), 0 10px 24px rgba(0,0,0,0.28)",
    } satisfies CSSProperties;
  }

  if (reward.milestone) {
    return {
      background:
        "linear-gradient(145deg, rgba(214,184,116,0.88) 0%, rgba(94,63,27,0.95) 52%, rgba(48,29,14,0.98) 100%)",
      boxShadow: "0 0 0 1px rgba(234,204,132,0.45), 0 8px 18px rgba(0,0,0,0.22)",
    } satisfies CSSProperties;
  }

  if (status === "past") {
    return {
      background:
        "linear-gradient(145deg, rgba(109,126,92,0.9) 0%, rgba(57,72,49,0.96) 48%, rgba(26,34,22,0.98) 100%)",
      boxShadow: "0 8px 18px rgba(0,0,0,0.2)",
    } satisfies CSSProperties;
  }

  return {
    background:
      "linear-gradient(145deg, rgba(104,112,126,0.58) 0%, rgba(40,46,55,0.86) 46%, rgba(18,22,30,0.95) 100%)",
    boxShadow: "0 6px 16px rgba(0,0,0,0.24)",
  } satisfies CSSProperties;
}

function getCellInnerStyle(status: RewardCellStatus) {
  if (status === "current") {
    return {
      background:
        "radial-gradient(circle at 50% 28%, rgba(255,240,193,0.42), transparent 42%), linear-gradient(180deg, rgba(111,60,15,0.38) 0%, rgba(31,14,5,0.88) 100%)",
    } satisfies CSSProperties;
  }

  if (status === "past") {
    return {
      background:
        "linear-gradient(180deg, rgba(75,97,66,0.82) 0%, rgba(27,38,23,0.92) 100%)",
    } satisfies CSSProperties;
  }

  return {
    background:
      "linear-gradient(180deg, rgba(44,49,58,0.82) 0%, rgba(16,19,24,0.94) 100%)",
  } satisfies CSSProperties;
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
  const [openedCurrentDay] = useState(currentDay);
  const [openedRewardDay] = useState(currentReward.day);

  const claimedDayCount = hasClaimed ? openedRewardDay : openedCurrentDay;
  const activeDay = hasClaimed ? 0 : openedRewardDay;
  const rewardCells = useMemo(
    () =>
      allRewards.map((reward) => {
        const status: RewardCellStatus =
          reward.day <= claimedDayCount
            ? "past"
            : reward.day === activeDay
              ? "current"
              : "future";

        return {
          reward,
          status,
          visual: getRewardVisual(reward.reward, t),
        };
      }),
    [activeDay, allRewards, claimedDayCount, t],
  );

  useEffect(() => {
    if (!hasClaimed) return;
    const timeout = window.setTimeout(() => onClose(), 1200);
    return () => window.clearTimeout(timeout);
  }, [hasClaimed, onClose]);

  const handleClaim = () => {
    if (isClaiming || hasClaimed) return;

    const result = onClaim();
    if (result === "claimed") {
      setHasClaimed(true);
      setIsClaiming(true);
      window.setTimeout(() => setIsClaiming(false), 320);
      return;
    }

    if (result === "already_claimed") {
      onClose();
    }
  };

  const claimButtonLabel = hasClaimed
    ? t("ui.daily_rewards.claimed_button", "REWARD CLAIMED")
    : t("ui.daily_rewards.claim_day", "{day}. GÜN ÖDÜLÜNÜ AL", { day: openedRewardDay });

  return (
    <div
      className="fixed inset-0 z-[600] flex items-start justify-center overflow-y-auto p-4 sm:py-6"
      style={{
        background: "rgba(3, 7, 18, 0.88)",
        backdropFilter: "blur(14px)",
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
            transform: translateY(24px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes dailyRewardCurrentGlow {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 18px rgba(255, 164, 47, 0.22);
          }
          50% {
            transform: scale(1.03);
            box-shadow: 0 0 28px rgba(255, 199, 88, 0.42);
          }
        }

        @keyframes dailyRewardParticleFloat {
          0% {
            opacity: 0;
            transform: translate3d(0, 16px, 0) scale(0.8);
          }
          25% {
            opacity: 0.8;
          }
          100% {
            opacity: 0;
            transform: translate3d(8px, -34px, 0) scale(1.15);
          }
        }

        @keyframes dailyRewardButtonGlow {
          0%, 100% {
            box-shadow: 0 0 0 rgba(255, 183, 56, 0), 0 18px 34px rgba(214, 122, 18, 0.28);
          }
          50% {
            box-shadow: 0 0 24px rgba(255, 208, 109, 0.28), 0 20px 38px rgba(214, 122, 18, 0.36);
          }
        }
      `}</style>

      <div
        className="relative my-auto w-[min(88vw,430px)] overflow-hidden border text-white shadow-[0_24px_72px_rgba(0,0,0,0.42)]"
        style={{
          borderRadius: "28px",
          borderColor: "rgba(255, 233, 176, 0.22)",
          animation: "dailyRewardCardEnter 0.42s cubic-bezier(0.2, 0.85, 0.25, 1)",
          background:
            "linear-gradient(180deg, rgba(6,11,20,0.92) 0%, rgba(12,20,33,0.98) 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, rgba(255,214,126,0.16), transparent 28%), linear-gradient(180deg, rgba(20,29,43,0.3) 0%, rgba(7,13,22,0.86) 100%)",
            opacity: 1,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 16%, rgba(255,223,145,0.16), transparent 30%), linear-gradient(120deg, transparent 0%, rgba(255,255,255,0.06) 18%, transparent 30%), linear-gradient(180deg, rgba(255,180,80,0.08) 0%, transparent 26%, transparent 74%, rgba(77,122,173,0.12) 100%)",
          }}
        />

        {Array.from({ length: 10 }).map((_, index) => (
          <span
            key={index}
            className="pointer-events-none absolute rounded-full"
            style={{
              width: `${8 + (index % 3) * 3}px`,
              height: `${8 + (index % 3) * 3}px`,
              left: `${10 + index * 8}%`,
              bottom: `${8 + (index % 4) * 9}%`,
              background: index % 2 === 0 ? "rgba(255,213,128,0.25)" : "rgba(156,220,255,0.18)",
              boxShadow: "0 0 12px rgba(255,255,255,0.12)",
              animation: `dailyRewardParticleFloat ${4.2 + index * 0.35}s ease-in-out infinite`,
              animationDelay: `${index * 0.28}s`,
            }}
          />
        ))}

        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 flex h-7 w-7 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/8 hover:text-white"
          aria-label={t("ui.daily_rewards.close_aria", "Close daily reward")}
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="relative z-10 max-h-[82svh] overflow-y-auto px-3.5 pb-4 pt-3.5 sm:px-4 sm:pb-5">
          <div className="pr-8">
            <div
              className="min-w-0 rounded-[18px] border px-3.5 py-2.5"
              style={{
                borderColor: "rgba(255,220,140,0.28)",
                background:
                  "linear-gradient(145deg, rgba(101,65,32,0.84) 0%, rgba(38,26,17,0.92) 100%)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,244,208,0.22), inset 0 -1px 0 rgba(0,0,0,0.3), 0 16px 34px rgba(0,0,0,0.24)",
              }}
            >
              <div
                className="text-[clamp(14px,3.2vw,20px)] font-black uppercase leading-tight tracking-[0.04em]"
                style={{
                  color: "#F8E7BE",
                  textShadow: "0 2px 10px rgba(0,0,0,0.35)",
                }}
              >
                {t("ui.daily_rewards.voyage_gifts_title", "Adventurer's Journey Gifts")}
              </div>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-5 gap-1.5 sm:gap-2">
            {rewardCells.map(({ reward, status, visual }) => {
              const isCurrent = status === "current";
              const isPast = status === "past";
              const isFuture = status === "future";
              const isNewlyClaimed = hasClaimed && reward.day === openedRewardDay;

              return (
                <div
                  key={reward.day}
                  className={`relative aspect-[0.92] rounded-[20px] p-[1.5px] ${isCurrent && !hasClaimed ? "animate-[dailyRewardCurrentGlow_1.8s_ease-in-out_infinite]" : ""}`}
                  style={getCellFrameStyle(reward, status)}
                >
                  <div
                    className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[18px]"
                    style={getCellInnerStyle(status)}
                  >
                    {isCurrent && !hasClaimed && (
                      <div
                        className="absolute inset-[10%] rounded-[16px]"
                        style={{
                          background:
                            "radial-gradient(circle, rgba(255,226,165,0.3) 0%, rgba(255,186,73,0.1) 52%, transparent 72%)",
                        }}
                      />
                    )}

                    <img
                      src={visual.imageSrc}
                      alt={visual.label}
                      className="relative z-10 max-h-[42px] max-w-[42px] object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.45)] sm:max-h-[48px] sm:max-w-[48px]"
                      style={{
                        opacity: isFuture ? 0.34 : isPast ? 0.74 : 1,
                        filter: isFuture ? "grayscale(0.3) blur(0.3px)" : "none",
                        transform: isCurrent ? "scale(1.08)" : "scale(1)",
                      }}
                    />

                    {visual.badgeText && (
                      <div
                        className="absolute bottom-1 left-1 right-1 z-10 truncate rounded-full px-1.5 py-[3px] text-center text-[8px] font-black uppercase tracking-[0.04em] sm:text-[9px]"
                        style={{
                          background: isFuture
                            ? "rgba(16,20,28,0.84)"
                            : "linear-gradient(135deg, rgba(255,235,184,0.92) 0%, rgba(212,151,53,0.92) 100%)",
                          color: isFuture ? "rgba(255,255,255,0.46)" : "#2A1405",
                          boxShadow: isFuture ? "none" : "0 4px 10px rgba(0,0,0,0.18)",
                        }}
                      >
                        {visual.badgeText}
                      </div>
                    )}

                    {typeof visual.extraCount === "number" && visual.extraCount > 0 && (
                      <div
                        className="absolute right-1 top-1 z-10 rounded-full px-1.5 py-[3px] text-[8px] font-black"
                        style={{
                          background: "rgba(10,16,26,0.82)",
                          color: "#FFE2A0",
                          border: "1px solid rgba(255,220,143,0.3)",
                        }}
                      >
                        +{visual.extraCount}
                      </div>
                    )}

                    {isPast && !isNewlyClaimed && (
                      <div
                        className="absolute right-1 top-1 z-10 flex h-4.5 w-4.5 items-center justify-center rounded-full"
                        style={{
                          background: "linear-gradient(135deg, #9BE15D 0%, #3FA34D 100%)",
                          boxShadow: "0 0 12px rgba(101, 217, 123, 0.24)",
                        }}
                      >
                        <Check className="h-3 w-3 text-[#0D2A11]" strokeWidth={3} />
                      </div>
                    )}

                    {isFuture && (
                      <div
                        className="absolute right-1 top-1 z-10 flex h-4.5 w-4.5 items-center justify-center rounded-full"
                        style={{
                          background: "rgba(6, 9, 14, 0.82)",
                          border: "1px solid rgba(255,255,255,0.12)",
                        }}
                      >
                        <Lock className="h-3 w-3 text-white/56" />
                      </div>
                    )}

                    {isNewlyClaimed && (
                      <div
                        className="absolute inset-0 z-20 flex items-center justify-center rounded-[18px]"
                        style={{
                          background: "radial-gradient(circle, rgba(104,218,131,0.22) 0%, rgba(19,61,26,0.08) 60%, transparent 82%)",
                        }}
                      >
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-full sm:h-12 sm:w-12"
                          style={{
                            background: "linear-gradient(135deg, #9BE15D 0%, #3FA34D 100%)",
                            boxShadow: "0 0 18px rgba(101, 217, 123, 0.34)",
                          }}
                        >
                          <Check className="h-6 w-6 text-[#0D2A11] sm:h-7 sm:w-7" strokeWidth={3.25} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleClaim}
            disabled={hasClaimed}
            className="mt-4 flex h-12 w-full items-center justify-center rounded-[18px] px-4 text-[14px] font-black uppercase tracking-[0.08em] text-[#2B1303] transition-transform active:scale-[0.985] disabled:cursor-default sm:h-[52px] sm:text-[15px]"
            style={{
              background: hasClaimed
                ? "linear-gradient(135deg, rgba(238,197,108,0.42) 0%, rgba(171,112,26,0.44) 100%)"
                : "linear-gradient(145deg, #FFE7A1 0%, #F8C34A 28%, #F39A20 62%, #A64E14 100%)",
              border: "1px solid rgba(255,228,156,0.34)",
              boxShadow: hasClaimed
                ? "none"
                : "inset 0 1px 0 rgba(255,249,217,0.65), inset 0 -1px 0 rgba(103,55,14,0.45), 0 18px 34px rgba(214,122,18,0.28)",
              animation: hasClaimed ? "none" : "dailyRewardButtonGlow 2.2s ease-in-out infinite",
            }}
          >
            {claimButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
