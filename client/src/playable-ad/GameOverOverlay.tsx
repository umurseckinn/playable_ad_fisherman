import { getFontFamily, t } from "./playableI18n";

type GameOverOverlayProps = {
  scenario: "rod_broken" | "storage_full";
  title: string;
  message: string;
  artSrc: string;
  accentTop: string;
  accentBottom: string;
  seaColor: string;
};

export function GameOverOverlay({
  scenario,
  title,
  message,
  artSrc,
  accentTop,
  accentBottom,
  seaColor,
}: GameOverOverlayProps) {
  const isRodBroken = scenario === "rod_broken";
  const accent = isRodBroken ? "#F97316" : "#22D3EE";
  const accentSoft = isRodBroken ? "rgba(249, 115, 22, 0.18)" : "rgba(34, 211, 238, 0.18)";
  const badgeLabel = isRodBroken
    ? t("ui.rod_rescue_pending", "Rod Rescue Pending")
    : t("ui.boat_rescue_pending", "Boat Rescue Pending");
  const helperText = isRodBroken
    ? t("ui.preparing_hook_rescue", "Preparing your last-chance hook rescue...")
    : t("ui.preparing_boat_rescue", "Preparing your emergency sea rescue...");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 15,
        display: "grid",
        placeItems: "center",
        padding: 24,
        background:
          "linear-gradient(180deg, rgba(2,6,23,0.38) 0%, rgba(2,6,23,0.82) 100%)",
        backdropFilter: "blur(10px)",
      }}
    >
      <style>{`
        @keyframes playableGameOverFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes playableGameOverPulse {
          0%, 100% { opacity: 0.55; transform: scale(0.96); }
          50% { opacity: 1; transform: scale(1.04); }
        }
      `}</style>
      <div
        style={{
          position: "relative",
          width: "min(348px, 100%)",
          padding: "28px 24px 22px",
          borderRadius: 32,
          border: "3px solid rgba(255,255,255,0.14)",
          boxShadow:
            "0 32px 80px rgba(2, 6, 23, 0.54), inset 0 1px 0 rgba(255,255,255,0.18)",
          background:
            "linear-gradient(180deg, rgba(2,6,23,0.98) 0%, rgba(15,23,42,0.96) 52%, rgba(2,6,23,0.98) 100%)",
          textAlign: "center",
          color: "#F8FAFC",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${accentTop} 0%, ${accentBottom} 26%, ${seaColor} 100%)`,
            opacity: 0.16,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -56,
            right: -36,
            width: 168,
            height: 168,
            borderRadius: "50%",
            background: accentSoft,
            filter: "blur(18px)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 24,
            right: 24,
            height: 1,
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.52) 50%, rgba(255,255,255,0) 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "8px 14px",
            borderRadius: 999,
            background: accentSoft,
            border: `1px solid ${accent}55`,
            color: "#FFFFFF",
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            position: "relative",
            zIndex: 1,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: accent,
              boxShadow: `0 0 14px ${accent}`,
              animation: "playableGameOverPulse 1s ease-in-out infinite",
            }}
          />
          {badgeLabel}
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            marginTop: 16,
            height: 164,
            display: "grid",
            placeItems: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 164,
              height: 164,
              borderRadius: "50%",
              background: accentSoft,
              filter: "blur(8px)",
              opacity: 0.95,
            }}
          />
          <img
            src={artSrc}
            alt={title}
            style={{
              position: "relative",
              height: 154,
              width: "auto",
              objectFit: "contain",
              animation: "playableGameOverFloat 2.8s ease-in-out infinite",
              filter: "drop-shadow(0 16px 28px rgba(0,0,0,0.42))",
            }}
          />
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            marginTop: 2,
            color: accent,
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            fontFamily: getFontFamily("body"),
          }}
        >
          {t("common.game_over", "Game Over")}
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            marginTop: 10,
            fontSize: 30,
            fontWeight: 900,
            lineHeight: 1.02,
            color: "#F8FAFC",
            textShadow: "0 4px 14px rgba(0,0,0,0.32)",
            fontFamily: getFontFamily(),
          }}
        >
          {title}
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            marginTop: 12,
            padding: "14px 16px",
            borderRadius: 20,
            background: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(248,250,252,0.88)",
            fontSize: 15,
            lineHeight: 1.42,
            fontWeight: 700,
            fontFamily: getFontFamily("body"),
          }}
        >
          {message}
        </div>
        <div
          style={{
            position: "relative",
            zIndex: 1,
            marginTop: 16,
            padding: "12px 14px",
            borderRadius: 18,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.09)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            color: "rgba(255,255,255,0.84)",
            fontSize: 13,
            fontWeight: 800,
            fontFamily: getFontFamily("body"),
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: accent,
              boxShadow: `0 0 14px ${accent}`,
              animation: "playableGameOverPulse 1s ease-in-out infinite",
            }}
          />
          {helperText}
        </div>
      </div>
    </div>
  );
}
