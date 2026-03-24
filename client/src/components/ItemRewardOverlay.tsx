import { AnimatePresence, motion } from "framer-motion";
import { FishNameReveal } from "@/components/FishNameReveal";
import { ItemRewardParticles } from "@/components/ItemRewardParticles";
import { defaultItemTheme, itemThemes, type RewardItemId } from "@/constants/itemThemes";
import { zIndexLevels } from "@/constants/zIndexLevels";
import { type RewardPhase } from "@/hooks/useItemRewardAnimation";
import { t } from "@/lib/i18n";

interface ItemRewardOverlayProps {
  item: { id: RewardItemId; name: string; imageUrl: string; quantity?: number };
  phase: RewardPhase;
  prefersReducedMotion: boolean;
  onDismiss: () => void;
}

export function ItemRewardOverlay({
  item,
  phase,
  prefersReducedMotion,
  onDismiss,
}: ItemRewardOverlayProps) {
  const theme = itemThemes[item.id] ?? defaultItemTheme;
  const hasStaticIdleReward = item.id === "shell" || item.id === "gold_doubloon";
  const canDismiss = phase === "idle";
  const enterCompleteAt = prefersReducedMotion ? 0.08 : theme.animationStyle === "float_up" ? 0.8 : theme.animationStyle === "orbit_settle" ? 1.1 : 0.5;
  const showParticles = !prefersReducedMotion && phase !== "entering";

  const assetInitial =
    theme.animationStyle === "spin_land"
      ? { x: 0, y: -320, rotate: 0, opacity: 0, scale: 1 }
      : theme.animationStyle === "float_up"
        ? { x: 0, y: 280, opacity: 0, scale: 0.92 }
        : theme.animationStyle === "orbit_settle"
          ? { x: 180, y: 0, opacity: 0, scale: 0.3, rotate: 0 }
          : { x: 0, y: 0, opacity: 0, scale: 0 };

  const assetAnimate =
    theme.animationStyle === "spin_land"
      ? { x: 0, y: [-320, 8, 0], rotate: [0, 360, 700, 720], opacity: [0, 1, 1, 1], scale: [1, 0.9, 1.05, 1] }
      : theme.animationStyle === "float_up"
        ? { x: [0, 6, -4, 2, 0], y: [280, 0, -8, 0], opacity: 1, scale: [0.92, 1.06, 0.98, 1.02, 1] }
        : theme.animationStyle === "orbit_settle"
          ? { x: [180, -120, 60, 0], y: [0, -120, 60, 0], opacity: 1, scale: [0.3, 1.1, 1], rotate: [0, 180, 360] }
          : { x: 0, y: 0, opacity: 1, scale: [0, 1.2, 1] };

  const staticIdlePose =
    theme.animationStyle === "spin_land"
      ? { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
      : theme.animationStyle === "orbit_settle"
        ? { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }
        : { x: 0, y: 0, opacity: 1, scale: 1 };

  const idleAnimate =
    theme.animationStyle === "spin_land"
      ? (hasStaticIdleReward ? staticIdlePose : { rotate: 360 })
      : theme.animationStyle === "float_up"
        ? { y: [0, -12, 0], x: [0, 4, 0, -4, 0] }
        : theme.animationStyle === "orbit_settle"
          ? (hasStaticIdleReward ? staticIdlePose : { rotate: [0, 5, 0, -5, 0], y: [0, -8, 0] })
          : { y: [0, -10, 0] };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 flex items-center justify-center px-6"
        style={{ zIndex: zIndexLevels.itemRewardOverlay }}
        initial={{ opacity: 0, backgroundColor: "rgba(0,0,0,0)" }}
        animate={{ opacity: 1, backgroundColor: theme.overlayTint }}
        exit={{ opacity: 0, backgroundColor: "rgba(0,0,0,0)" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        onPointerDown={() => {
          if (canDismiss) onDismiss();
        }}
      >
        {!prefersReducedMotion && (
          <motion.div
            className="absolute inset-0 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        )}
        <ItemRewardParticles active={showParticles} theme={theme} />

        <div className="relative flex w-full max-w-md flex-col items-center gap-6">
          <motion.div
            className="relative"
            style={{ zIndex: zIndexLevels.itemRewardAsset }}
            initial={assetInitial}
            animate={phase === "entering" ? assetAnimate : phase === "idle" ? idleAnimate : { opacity: 0, scale: 0.92 }}
            transition={{
              duration: enterCompleteAt,
              ease: prefersReducedMotion ? "easeOut" : [0.34, 1.56, 0.64, 1],
              repeat: phase === "idle" && !hasStaticIdleReward ? Infinity : 0,
            }}
          >
            <div
              className="absolute inset-0 rounded-full blur-2xl"
              style={{
                background: theme.glowColor,
                ["--glow-color" as string]: theme.glowColor,
                ["--glow-alt-color" as string]: theme.glowColorAlt,
                animation: prefersReducedMotion ? undefined : "3s ease-in-out infinite glowPulse",
              }}
            />
            <img src={item.imageUrl} alt={item.name} className="relative h-48 w-48 object-contain" />
          </motion.div>

          <div className="w-full" style={{ zIndex: zIndexLevels.itemRewardText }}>
            <FishNameReveal
              title={item.name}
              subtitle={theme.subTitle}
              titleDelay={enterCompleteAt + 0.2}
              subtitleDelay={enterCompleteAt + 0.4}
              quantity={item.quantity}
              quantityDelay={enterCompleteAt + 0.5}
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
        `}</style>
      </motion.div>
    </AnimatePresence>
  );
}
