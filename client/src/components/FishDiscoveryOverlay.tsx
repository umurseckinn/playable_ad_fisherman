import { AnimatePresence, motion } from "framer-motion";
import { FishNameReveal } from "@/components/FishNameReveal";
import { FishDiscoveryParticles } from "@/components/FishDiscoveryParticles";
import { defaultFishTheme, fishThemes, type DiscoveryFishId } from "@/constants/fishThemes";
import { zIndexLevels } from "@/constants/zIndexLevels";
import { useFishDiscoveryAnimation } from "@/hooks/useFishDiscoveryAnimation";
import { t } from "@/lib/i18n";

interface FishDiscoveryOverlayProps {
  fish: { id: DiscoveryFishId; name: string; imageUrl: string };
  onDismiss: () => void;
}

export function FishDiscoveryOverlay({ fish, onDismiss }: FishDiscoveryOverlayProps) {
  const theme = fishThemes[fish.id] ?? defaultFishTheme;
  const { phase, dismiss, prefersReducedMotion } = useFishDiscoveryAnimation(onDismiss);
  const isZap = fish.id === "zap";
  const isTide = fish.id === "tide";
  const isBubbles = fish.id === "bubbles";
  const showParticles =
    !prefersReducedMotion &&
    (isBubbles ? phase !== "exiting" : phase !== "entering" && phase !== "exiting");
  const canDismiss = phase === "idle";
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 420;
  const exitX = -(viewportWidth + 320);

  const fishEnterInitial = isTide
    ? { x: 0, y: 420, rotate: 8, opacity: 0, scaleX: 0.75, scaleY: 1.4 }
    : isZap
      ? { x: 0, y: -360, rotate: 0, opacity: 0 }
      : isBubbles
        ? { x: 0, y: 300, opacity: 0, scaleX: 0.85, scaleY: 1.2 }
      : { x: 420, y: 0, rotate: -6, opacity: 0, scaleX: 1.4, scaleY: 0.72 };

  const fishEnterAnimate = isTide
    ? { x: 0, y: [420, 15, 0], scaleX: [0.75, 1.08, 1], scaleY: [1.4, 0.92, 1], rotate: [8, 0, 0], opacity: [0, 1, 1] }
    : isZap
      ? { x: 0, y: 0, rotate: 0, opacity: 1 }
      : isBubbles
        ? { x: 0, y: [300, -18, 0], scaleX: [0.85, 1.05, 1], scaleY: [1.2, 0.95, 1], opacity: [0, 1, 1] }
      : { x: [420, 20, 0], y: [0, 0, 0], scaleX: [1.4, 0.92, 1], scaleY: [0.72, 1.08, 1], rotate: [-6, 0, 0], opacity: [0, 1, 1] };

  const entryDuration = prefersReducedMotion ? 0.2 : isZap ? 0.6 : isTide ? 0.65 : isBubbles ? 0.7 : 0.55;
  const entryEase = prefersReducedMotion
    ? "easeOut"
    : isZap
      ? [0.36, 0.07, 0.19, 0.97]
      : isTide
        ? [0.22, 1.2, 0.36, 1]
        : isBubbles
          ? [0.22, 1.3, 0.36, 1]
        : [0.15, 0, 0.1, 1];
  const idleAnimationName =
    theme.idleAnimation === "drift"
      ? "idleDrift"
      : theme.idleAnimation === "pulse"
        ? "idlePulse"
        : "idleFloat";
  const idleAnimationDuration =
    fish.id === "zap"
      ? 1.6
      : fish.id === "tide"
        ? 2.2
        : fish.id === "bubbles"
          ? 3.0
        : theme.idleAnimation === "drift"
          ? 3.4
          : theme.idleAnimation === "pulse"
            ? 2.4
            : 2.8;
  const idleRotate = fish.id === "leaf" ? "3deg" : fish.id === "sakura" ? "2deg" : "0deg";
  const idlePulseScale = isZap ? "1.06" : "1.04";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 flex items-center justify-center px-6"
        style={{ zIndex: zIndexLevels.fishDiscoveryOverlay }}
        initial={{ opacity: 0, backgroundColor: "rgba(0,0,0,0)" }}
        animate={{
          opacity: 1,
          backgroundColor: theme.overlayTint,
        }}
        exit={{ opacity: 0, backgroundColor: "rgba(0,0,0,0)" }}
        transition={{ duration: prefersReducedMotion ? 0.18 : 0.6, ease: "easeOut" }}
        onPointerDown={() => {
          if (canDismiss) dismiss();
        }}
      >
        {!prefersReducedMotion && (
          <motion.div
            className="absolute inset-0 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        )}

        {isZap && !prefersReducedMotion && (
          <motion.div
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0] }}
            transition={{ delay: 0.58, duration: 0.08, ease: "easeOut" }}
          />
        )}

        {!prefersReducedMotion && !isBubbles && (phase === "entering" || phase === "exiting") && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ zIndex: zIndexLevels.fishDiscoveryOverlay + 5 }}
          >
            <div className="whoosh-sweep" />
          </div>
        )}

        <div
          className="absolute inset-0"
          style={{
            opacity: phase === "dismissing" || phase === "exiting" ? 0 : 1,
            transition: "opacity 200ms ease-out",
          }}
        >
          <FishDiscoveryParticles active={showParticles} theme={theme} />
        </div>

        <div className="relative flex w-full max-w-md flex-col items-center gap-6">
          <div className="relative flex h-64 w-64 items-center justify-center">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
              style={{
                zIndex: zIndexLevels.fishDiscoveryFish,
                background: theme.glowColor,
                boxShadow: `0 0 30px 10px ${theme.glowColor}`,
                ["--glow-color" as string]: theme.glowColor,
                ["--glow-alt-color" as string]: theme.glowColorAlt,
                animation: prefersReducedMotion
                  ? undefined
                  : `${fish.id === "lava" ? 1.8 : fish.id === "bubbles" ? 2.4 : 2}s ease-in-out infinite glowPulse`,
                opacity: phase === "dismissing" || phase === "exiting" ? 0 : 1,
                transition: "opacity 200ms ease-out",
              }}
            />

            <motion.div
              className="relative"
              style={{ zIndex: zIndexLevels.fishDiscoveryFish + 1, transformOrigin: "center center" }}
              initial={fishEnterInitial}
              animate={
                phase === "entering"
                  ? fishEnterAnimate
                  : phase === "idle" || phase === "dismissing"
                    ? fishEnterAnimate
                    : isBubbles
                      ? { y: [0, -300], opacity: [1, 0], scaleX: [1, 0.9], scaleY: [1, 1.1] }
                      : { x: [0, exitX], scaleX: [1, 1.45], scaleY: [1, 0.68], opacity: [1, 0] }
              }
              transition={{
                duration: phase === "exiting" ? (isBubbles ? 0.45 : 0.38) : entryDuration,
                ease: phase === "exiting" ? (isBubbles ? [0.4, 0, 0.6, 1] : [0.55, 0, 1, 0.45]) : entryEase,
                times:
                  phase === "exiting"
                    ? [0, 1]
                    : isZap || prefersReducedMotion
                      ? undefined
                      : isBubbles
                        ? [0, 0.7, 1]
                        : [0, 0.75, 1],
              }}
            >
              <motion.div
                className="relative"
                style={{
                  animation:
                    phase === "idle" && !prefersReducedMotion
                      ? `${idleAnimationName} ${idleAnimationDuration}s ease-in-out infinite`
                      : undefined,
                  ["--idle-rotate" as string]: idleRotate,
                  ["--idle-pulse-scale" as string]: idlePulseScale,
                }}
              >
                {!prefersReducedMotion && !isBubbles && (phase === "entering" || phase === "exiting") && (
                  <div className={`fish-trail${phase === "exiting" ? " fish-trail--exit" : ""}`} />
                )}
                <motion.img
                  src={fish.imageUrl}
                  alt={fish.name}
                  className="h-56 w-56 object-contain"
                  animate={
                    prefersReducedMotion
                      ? {}
                      : {
                          scale: [1, 1.08, 1],
                        }
                  }
                  transition={{ delay: prefersReducedMotion ? 0 : 0.9, duration: 0.32, ease: "easeOut" }}
                />
              </motion.div>
            </motion.div>
          </div>

          <div className="w-full" style={{ zIndex: zIndexLevels.fishDiscoveryText }}>
            <FishNameReveal
              title={fish.name}
              subtitle={theme.subTitle}
              titleDelay={prefersReducedMotion ? 0.08 : 1.1}
              subtitleDelay={prefersReducedMotion ? 0.12 : 1.3}
            />
          </div>

          <motion.div
            className="text-sm font-black uppercase tracking-[0.24em] text-white/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: canDismiss ? [0.25, 1, 0.25] : 0 }}
            transition={{ duration: 1.6, repeat: canDismiss ? Infinity : 0, ease: "easeInOut" }}
          >
            {t("common.tap_to_continue", "Tap to continue")}
          </motion.div>
        </div>
        <style>{`
          @keyframes glowPulse {
            0%, 100% { box-shadow: 0 0 30px 10px var(--glow-color); }
            50% { box-shadow: 0 0 55px 20px var(--glow-alt-color); }
          }
          @keyframes idleDrift {
            0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
            25% { transform: translate(8px, -10px) rotate(var(--idle-rotate, 0deg)); }
            75% { transform: translate(-8px, -5px) rotate(calc(var(--idle-rotate, 0deg) * -1)); }
          }
          @keyframes idleFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-14px); }
          }
          @keyframes idlePulse {
            0%, 100% { transform: scale(1) translateY(0px); }
            50% { transform: scale(var(--idle-pulse-scale, 1.04)) translateY(-10px); }
          }
          .fish-trail::before,
          .fish-trail::after {
            content: '';
            position: absolute;
            right: 100%;
            border-radius: 999px;
            animation: trailLine 0.5s cubic-bezier(0.15, 0, 0.05, 1) both;
          }
          .fish-trail::before {
            top: 42%;
            width: 72px;
            height: 3px;
            background: linear-gradient(to right, transparent, rgba(255,255,255,0.55));
            margin-right: 12px;
            animation-delay: 0.05s;
          }
          .fish-trail::after {
            top: 56%;
            width: 44px;
            height: 2px;
            background: linear-gradient(to right, transparent, rgba(255,255,255,0.35));
            margin-right: 18px;
            animation-delay: 0.1s;
          }
          @keyframes trailLine {
            0% { transform: scaleX(0); opacity: 0; transform-origin: right center; }
            35% { transform: scaleX(1); opacity: 1; transform-origin: right center; }
            100% { transform: scaleX(0.6); opacity: 0; transform-origin: right center; }
          }
          .fish-trail--exit::before,
          .fish-trail--exit::after {
            animation: trailLineExit 0.32s cubic-bezier(0.55, 0, 1, 0.45) both;
          }
          @keyframes trailLineExit {
            0% { transform: scaleX(0); opacity: 0; transform-origin: right center; }
            40% { transform: scaleX(1.2); opacity: 1; transform-origin: right center; }
            100% { transform: scaleX(1.2); opacity: 0; transform-origin: right center; }
          }
          .whoosh-sweep {
            position: absolute;
            inset: 0;
            background: linear-gradient(
              to left,
              transparent 0%,
              transparent 30%,
              rgba(255, 255, 255, 0.06) 50%,
              rgba(255, 255, 255, 0.13) 60%,
              rgba(255, 255, 255, 0.06) 70%,
              transparent 100%
            );
            animation: whooshSweep 0.5s cubic-bezier(0.15, 0, 0.1, 1) both;
          }
          @keyframes whooshSweep {
            from { transform: translateX(100%); opacity: 1; }
            to { transform: translateX(-120%); opacity: 0; }
          }
        `}</style>
      </motion.div>
    </AnimatePresence>
  );
}
