import type { UpgradeTutorialTarget } from "./AdHUD";

type UpgradeTutorialOverlayProps = {
  target: UpgradeTutorialTarget;
};

const HAND_POSITION: Record<UpgradeTutorialTarget, { left: string; top: string }> = {
  boat: { left: "44%", top: "5.6%" },
  rod: { left: "79%", top: "5.6%" },
};

const COPY: Record<UpgradeTutorialTarget, { eyebrow: string; title: string; body: string }> = {
  boat: {
    eyebrow: "Yükseltme Hazır",
    title: "Tekneni Yükselt",
    body: "Daha hızlı gitmek ve daha değerli balıklar yakalamak için vurgulanan düğmeye dokun.",
  },
  rod: {
    eyebrow: "Yükseltme Hazır",
    title: "Oltanı Yükselt",
    body: "Daha derine atmak ve daha iyi avlar çekmek için vurgulanan düğmeye dokun.",
  },
};

export function UpgradeTutorialOverlay({ target }: UpgradeTutorialOverlayProps) {
  const handPosition = HAND_POSITION[target];
  const copy = COPY[target];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 11,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <style>
        {`
          @keyframes playableUpgradeTutorialHand {
            0%, 100% {
              transform: translate3d(0, 22px, 0) scale(1);
              opacity: 0.72;
            }
            42% {
              transform: translate3d(0, 0, 0) scale(0.88);
              opacity: 1;
            }
            62% {
              transform: translate3d(0, 0, 0) scale(0.88);
              opacity: 1;
            }
          }

          @keyframes playableUpgradeTutorialLabel {
            0%, 100% { transform: translate(-50%, -50%) translateY(0); opacity: 0.92; }
            50% { transform: translate(-50%, -50%) translateY(-5px); opacity: 1; }
          }
        `}
      </style>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(2,6,23,0.48)",
          backdropFilter: "blur(9px)",
          WebkitBackdropFilter: "blur(9px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: "min(82%, 340px)",
          padding: "20px 22px 22px",
          borderRadius: 28,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.72) 100%)",
          border: "1px solid rgba(255,255,255,0.62)",
          backdropFilter: "blur(18px) saturate(150%)",
          WebkitBackdropFilter: "blur(18px) saturate(150%)",
          color: "#06111F",
          textAlign: "center",
          boxShadow:
            "0 24px 46px rgba(2,6,23,0.28), inset 0 1px 0 rgba(255,255,255,0.64)",
          animation: "playableUpgradeTutorialLabel 1.15s ease-in-out infinite",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "7px 12px",
            borderRadius: 999,
            background: "rgba(6,17,31,0.08)",
            color: "rgba(6,17,31,0.72)",
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: "0.16em",
            lineHeight: 1,
            textTransform: "uppercase",
          }}
        >
          {copy.eyebrow}
        </div>
        <div
          style={{
            marginTop: 12,
            color: "#06111F",
            fontSize: 30,
            fontWeight: 950,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            textShadow: "0 1px 0 rgba(255,255,255,0.5)",
          }}
        >
          {copy.title}
        </div>
        <div
          style={{
            margin: "10px auto 0",
            maxWidth: 280,
            color: "rgba(6,17,31,0.72)",
            fontSize: 15,
            fontWeight: 800,
            lineHeight: 1.34,
          }}
        >
          {copy.body}
        </div>
      </div>

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: handPosition.left,
          top: "9.2%",
          transform: "translateX(-50%)",
          fontSize: 56,
          lineHeight: 1,
          filter: "drop-shadow(0 12px 20px rgba(2,6,23,0.36))",
          transformOrigin: "50% 20%",
          animation: "playableUpgradeTutorialHand 1.05s ease-in-out infinite",
        }}
      >
        👆
      </div>
    </div>
  );
}
