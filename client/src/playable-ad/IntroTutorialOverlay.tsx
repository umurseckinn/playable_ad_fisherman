import {
  PLAYABLE_INTRO_TUTORIAL_FISH_X,
  PLAYABLE_INTRO_TUTORIAL_FISH_Y,
} from "./adConfig";
import bubbleFish from "./generated-assets/bubble_fish.png";
import paintedSkiffBoat from "./generated-assets/the_painted_skiff.png";
import rodOriginalL1 from "./generated-assets/rod_hook_l1_playable.png";

const CANVAS_WIDTH = 450;
const CANVAS_HEIGHT = 800;
const SEA_LEVEL_Y = CANVAS_HEIGHT * 0.25;
const PIVOT_X = 225;
const PIVOT_Y = 242;
const INTRO_ARC_CENTER_X = PIVOT_X;
const INTRO_ARC_CENTER_Y = SEA_LEVEL_Y - 12;
const INTRO_ARC_RADIUS = 150;
const INTRO_ARC_PATH = `M ${INTRO_ARC_CENTER_X - INTRO_ARC_RADIUS} ${INTRO_ARC_CENTER_Y} A ${INTRO_ARC_RADIUS} ${INTRO_ARC_RADIUS} 0 0 0 ${INTRO_ARC_CENTER_X + INTRO_ARC_RADIUS} ${INTRO_ARC_CENTER_Y}`;
const BOAT_DISPLAY_WIDTH = 180;
const BOAT_NATIVE_WIDTH = 855;
const BOAT_NATIVE_HEIGHT = 710;
const BOAT_DISPLAY_HEIGHT = BOAT_NATIVE_HEIGHT * (BOAT_DISPLAY_WIDTH / BOAT_NATIVE_WIDTH);
const BOAT_DRAW_X = CANVAS_WIDTH / 2 - BOAT_DISPLAY_WIDTH / 2;
const BOAT_DRAW_Y = SEA_LEVEL_Y - BOAT_DISPLAY_HEIGHT * 0.72;
const ROD_TIP_X = BOAT_DRAW_X + 543 * (BOAT_DISPLAY_WIDTH / BOAT_NATIVE_WIDTH);
const ROD_TIP_Y = BOAT_DRAW_Y + 2 * (BOAT_DISPLAY_WIDTH / BOAT_NATIVE_WIDTH);
const HOOK_ANGLE = Math.atan2(
  PLAYABLE_INTRO_TUTORIAL_FISH_Y - PIVOT_Y,
  PLAYABLE_INTRO_TUTORIAL_FISH_X - PIVOT_X,
);
const HOOK_X = PIVOT_X + Math.cos(HOOK_ANGLE) * 30;
const HOOK_Y = PIVOT_Y + Math.sin(HOOK_ANGLE) * 30;
const HOOK_ROTATION_DEGREES = ((HOOK_ANGLE - Math.PI / 2) * 180) / Math.PI;
const HOOK_SPRITE_WIDTH = 51.2;
const HOOK_SPRITE_HEIGHT = 76.8;
const FISH_SIZE = 72;

export function IntroTutorialOverlay() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 12,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <style>
        {`
          @keyframes playableIntroDash {
            to { stroke-dashoffset: -32; }
          }

          @keyframes playableIntroGlow {
            0%, 100% { opacity: 0.58; }
            50% { opacity: 1; }
          }

          @keyframes playableIntroTapHand {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.74; }
            45% { transform: translate3d(-10px, 18px, 0) scale(0.88); opacity: 1; }
            62% { transform: translate3d(-10px, 18px, 0) scale(0.88); opacity: 1; }
          }
        `}
      </style>

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 33%, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 34%), rgba(2,6,23,0.25)",
        }}
      />

      <svg
        viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
        }}
      >
        <defs>
          <filter id="introNeonGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d={`${INTRO_ARC_PATH} L ${INTRO_ARC_CENTER_X} ${INTRO_ARC_CENTER_Y} Z`}
          fill="rgba(8, 47, 73, 0.34)"
          stroke="none"
          filter="url(#introNeonGlow)"
        />
        <path
          d={INTRO_ARC_PATH}
          fill="none"
          stroke="rgba(14, 116, 144, 0.98)"
          strokeWidth="5"
          strokeLinecap="round"
          filter="url(#introNeonGlow)"
          style={{
            animation: "playableIntroGlow 1.4s ease-in-out infinite",
          }}
        />
        <path
          d={INTRO_ARC_PATH}
          fill="none"
          stroke="rgba(125,211,252,0.78)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <image
          href={paintedSkiffBoat}
          x={BOAT_DRAW_X}
          y={BOAT_DRAW_Y}
          width={BOAT_DISPLAY_WIDTH}
          height={BOAT_DISPLAY_HEIGHT}
          preserveAspectRatio="none"
        />

        <path
          d={`M ${ROD_TIP_X} ${ROD_TIP_Y} Q ${(ROD_TIP_X + PIVOT_X) / 2} ${(ROD_TIP_Y + PIVOT_Y) / 2 + 30} ${PIVOT_X} ${PIVOT_Y}`}
          fill="none"
          stroke="rgba(255,255,255,0.82)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line
          x1={PIVOT_X}
          y1={PIVOT_Y}
          x2={HOOK_X}
          y2={HOOK_Y}
          stroke="rgba(255,255,255,0.92)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <image
          href={rodOriginalL1}
          x={-HOOK_SPRITE_WIDTH / 2}
          y={-5}
          width={HOOK_SPRITE_WIDTH}
          height={HOOK_SPRITE_HEIGHT}
          preserveAspectRatio="none"
          transform={`translate(${HOOK_X} ${HOOK_Y}) rotate(${HOOK_ROTATION_DEGREES})`}
        />

        <line
          x1={PIVOT_X}
          y1={PIVOT_Y}
          x2={PLAYABLE_INTRO_TUTORIAL_FISH_X}
          y2={PLAYABLE_INTRO_TUTORIAL_FISH_Y}
          stroke="rgba(253,230,138,0.98)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="13 11"
          filter="url(#introNeonGlow)"
          style={{
            animation: "playableIntroDash 1.1s linear infinite",
          }}
        />
        <line
          x1={PIVOT_X}
          y1={PIVOT_Y}
          x2={PLAYABLE_INTRO_TUTORIAL_FISH_X}
          y2={PLAYABLE_INTRO_TUTORIAL_FISH_Y}
          stroke="rgba(15,23,42,0.7)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="13 11"
          style={{
            animation: "playableIntroDash 1.1s linear infinite",
          }}
        />

        <image
          href={bubbleFish}
          x={PLAYABLE_INTRO_TUTORIAL_FISH_X - FISH_SIZE / 2}
          y={PLAYABLE_INTRO_TUTORIAL_FISH_Y - FISH_SIZE / 2}
          width={FISH_SIZE}
          height={FISH_SIZE}
          preserveAspectRatio="none"
        />

        <circle
          cx={PLAYABLE_INTRO_TUTORIAL_FISH_X}
          cy={PLAYABLE_INTRO_TUTORIAL_FISH_Y}
          r="44"
          fill="none"
          stroke="rgba(34,211,238,0.82)"
          strokeWidth="3"
          strokeDasharray="9 7"
          filter="url(#introNeonGlow)"
          style={{
            animation: "playableIntroDash 1.4s linear infinite",
          }}
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "7%",
          transform: "translateX(-50%)",
          width: "min(86%, 360px)",
          padding: "14px 18px",
          borderRadius: 22,
          background: "rgba(255,255,255,0.82)",
          border: "1px solid rgba(255,255,255,0.58)",
          boxShadow: "0 18px 34px rgba(2,6,23,0.24)",
          color: "#06111F",
          fontSize: 18,
          fontWeight: 900,
          lineHeight: 1.22,
          textAlign: "center",
          textShadow: "0 1px 0 rgba(255,255,255,0.45)",
        }}
      >
        Oltayla balık aynı hizaya geldiğinde yakalamak için ekrana dokun.
      </div>

      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "58%",
          top: "54%",
          fontSize: 58,
          lineHeight: 1,
          filter: "drop-shadow(0 12px 20px rgba(2,6,23,0.34))",
          transformOrigin: "55% 74%",
          animation: "playableIntroTapHand 1.05s ease-in-out infinite",
        }}
      >
        👆
      </div>
    </div>
  );
}
