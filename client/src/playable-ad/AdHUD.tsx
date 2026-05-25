import type { CSSProperties } from "react";
import goldDoubloon from "./generated-assets/gold_doubloon.png";

export type UpgradeTutorialTarget = "boat" | "rod";

type UpgradeCardProps = {
  title: string;
  nextLevel: number | null;
  cost: number | null;
  canUpgrade: boolean;
  accent: string;
  animation: string;
  isHighlighted?: boolean;
  isMuted?: boolean;
  onUpgrade: () => void;
};

type AdHUDProps = {
  coins: number;
  boatLevel: 1 | 2 | 3;
  rodLevel: 1 | 2 | 3;
  nextBoatCost: number | null;
  nextRodCost: number | null;
  canUpgradeBoat: boolean;
  canUpgradeRod: boolean;
  onBoatUpgrade: () => void;
  onRodUpgrade: () => void;
  upgradeTutorialTarget?: UpgradeTutorialTarget | null;
};

const panelStyle: CSSProperties = {
  border: "2px solid rgba(255,255,255,0.18)",
  borderRadius: 18,
  background: "rgba(3, 16, 31, 0.78)",
  boxShadow: "0 14px 30px rgba(0,0,0,0.28)",
  backdropFilter: "blur(10px)",
  color: "#fff",
};

const TOP_BAR_ITEM_HEIGHT = 38;
const UPGRADE_BUTTON_ANIMATION = "playableUpgradeReadyPulse 1.15s ease-in-out infinite";

function UpgradeCard({
  title,
  nextLevel,
  cost,
  canUpgrade,
  accent,
  animation,
  isHighlighted = false,
  isMuted = false,
  onUpgrade,
}: UpgradeCardProps) {
  const isMaxed = nextLevel === null || cost === null;
  const canPurchase = canUpgrade && !isMaxed && !isMuted;

  return (
    <button
      type="button"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        if (isMuted) return;
        onUpgrade();
      }}
      disabled={!canPurchase}
      style={{
        ...panelStyle,
        pointerEvents: "auto",
        minWidth: 0,
        minHeight: TOP_BAR_ITEM_HEIGHT,
        height: TOP_BAR_ITEM_HEIGHT,
        padding: "5px clamp(6px, 1.6vw, 10px)",
        boxSizing: "border-box",
        borderColor: isHighlighted
          ? "#FFFFFF"
          : canPurchase
            ? `${accent}99`
            : "rgba(255,255,255,0.12)",
        background: canPurchase
          ? `linear-gradient(180deg, ${accent} 0%, rgba(255,255,255,0.9) 180%)`
          : "rgba(31,41,55,0.82)",
        color: canPurchase ? "#04111D" : "rgba(255,255,255,0.66)",
        cursor: canPurchase ? "pointer" : "not-allowed",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6,
        flex: "1 1 0",
        animation,
        position: "relative",
        overflow: "hidden",
        isolation: "isolate",
        transformOrigin: "center",
        zIndex: isHighlighted ? 4 : 1,
        filter: isMuted ? "blur(3px)" : "none",
        opacity: isMuted ? 0.36 : 1,
        boxShadow: isHighlighted
          ? `0 0 0 5px rgba(255,255,255,0.26), 0 0 28px ${accent}CC, 0 18px 36px rgba(0,0,0,0.34)`
          : panelStyle.boxShadow,
        willChange: canPurchase ? "transform, box-shadow" : "auto",
      }}
    >
      {canPurchase ? (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-55%",
            left: "-18%",
            width: "34%",
            height: "220%",
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 35%, rgba(255,255,255,0.6) 50%, rgba(255,255,255,0.18) 65%, rgba(255,255,255,0) 100%)",
            transform: "translate3d(-180%, 0, 0) rotate(16deg)",
            transformOrigin: "center",
            animation: "playableUpgradeSheen 2.2s linear infinite",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      ) : null}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 0,
          minWidth: 0,
          flex: 1,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 900,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {isMaxed ? title : `${title} Sv${nextLevel}`}
        </div>
      </div>
      <div
        style={{
          minHeight: 22,
          minWidth: isMaxed ? 36 : 48,
          padding: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 4,
          color: canPurchase ? "#04111D" : "rgba(255,255,255,0.72)",
          fontSize: 15,
          fontWeight: 900,
          letterSpacing: "0.02em",
          whiteSpace: "nowrap",
          flexShrink: 0,
          position: "relative",
          zIndex: 1,
        }}
      >
        {isMaxed ? (
          "MAKS"
        ) : (
          <>
            <img
                src={goldDoubloon}
                alt=""
                aria-hidden="true"
                style={{
                  width: 17,
                  height: 17,
                  objectFit: "contain",
                  display: "block",
                }}
              />
              {cost}
          </>
        )}
      </div>
    </button>
  );
}

export function AdHUD({
  coins,
  boatLevel,
  rodLevel,
  nextBoatCost,
  nextRodCost,
  canUpgradeBoat,
  canUpgradeRod,
  onBoatUpgrade,
  onRodUpgrade,
  upgradeTutorialTarget = null,
}: AdHUDProps) {
  const hasUpgradeTutorial = upgradeTutorialTarget !== null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: hasUpgradeTutorial ? 14 : 10,
      }}
    >
      <style>
        {`
          @keyframes playableUpgradeReadyPulse {
            0% {
              transform: translateY(0) scale(1);
              box-shadow: 0 14px 30px rgba(0,0,0,0.28);
            }
            35% {
              transform: translateY(-1px) scale(1.035);
              box-shadow: 0 18px 34px rgba(0,0,0,0.32);
            }
            70% {
              transform: translateY(0) scale(0.985);
              box-shadow: 0 12px 24px rgba(0,0,0,0.24);
            }
            100% {
              transform: translateY(0) scale(1);
              box-shadow: 0 14px 30px rgba(0,0,0,0.28);
            }
          }

          @keyframes playableUpgradeSheen {
            0% {
              transform: translate3d(-180%, 0, 0) rotate(16deg);
              opacity: 0;
            }
            10% {
              opacity: 0.3;
            }
            45% {
              opacity: 0.82;
            }
            70% {
              opacity: 0.18;
            }
            100% {
              transform: translate3d(360%, 0, 0) rotate(16deg);
              opacity: 0;
            }
          }
        `}
      </style>
      <div
        style={{
          position: "absolute",
          top: "calc(env(safe-area-inset-top, 0px) + 8px)",
          left: "calc(env(safe-area-inset-left, 0px) + 8px)",
          right: "calc(env(safe-area-inset-right, 0px) + 8px)",
          display: "flex",
          gap: "clamp(5px, 1.4vw, 8px)",
          alignItems: "center",
          justifyContent: "center",
          maxWidth: 470,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            ...panelStyle,
            background: "rgba(31,41,55,0.82)",
            borderColor: "rgba(255,255,255,0.12)",
            minWidth: 52,
            width: "clamp(52px, 15vw, 78px)",
            minHeight: TOP_BAR_ITEM_HEIGHT,
            height: TOP_BAR_ITEM_HEIGHT,
            padding: "4px clamp(6px, 1.8vw, 10px)",
            boxSizing: "border-box",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 5,
            color: "#fff",
            fontSize: 14,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "0.02em",
            textShadow: "0 3px 10px rgba(0,0,0,0.32)",
            flexShrink: 0,
            filter: hasUpgradeTutorial ? "blur(3px)" : "none",
            opacity: hasUpgradeTutorial ? 0.36 : 1,
          }}
        >
          <img
            src={goldDoubloon}
            alt="Altın Dublon"
            style={{
              width: 16,
              height: 16,
              objectFit: "contain",
              display: "block",
            }}
          />
          {coins}
        </div>
        <UpgradeCard
          title="Tekne"
          nextLevel={boatLevel < 3 ? boatLevel + 1 : null}
          cost={nextBoatCost}
          canUpgrade={canUpgradeBoat}
          accent="#7DD3FC"
          onUpgrade={onBoatUpgrade}
          animation={canUpgradeBoat && nextBoatCost !== null ? UPGRADE_BUTTON_ANIMATION : "none"}
          isHighlighted={upgradeTutorialTarget === "boat"}
          isMuted={hasUpgradeTutorial && upgradeTutorialTarget !== "boat"}
        />
        <UpgradeCard
          title="Olta"
          nextLevel={rodLevel < 3 ? rodLevel + 1 : null}
          cost={nextRodCost}
          canUpgrade={canUpgradeRod}
          accent="#FDE68A"
          onUpgrade={onRodUpgrade}
          animation={canUpgradeRod && nextRodCost !== null ? UPGRADE_BUTTON_ANIMATION : "none"}
          isHighlighted={upgradeTutorialTarget === "rod"}
          isMuted={hasUpgradeTutorial && upgradeTutorialTarget !== "rod"}
        />
      </div>
    </div>
  );
}
