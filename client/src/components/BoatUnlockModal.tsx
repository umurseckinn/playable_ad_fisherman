import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { t } from "@/lib/i18n";
import { useBoatUnlockAnimation } from "@/hooks/useBoatUnlockAnimation";
import { BoatUnlockParticles } from "@/components/BoatUnlockParticles";
import { ShimmerOverlay } from "@/components/ShimmerOverlay";

interface BoatUnlockModalProps {
  isOpen: boolean;
  vehicle: {
    file: string;
    name: string;
    captain: string;
  };
  storyParagraphs: string[];
  onClose: () => void;
  isNewUnlock: boolean;
}

export function BoatUnlockModal({
  isOpen,
  vehicle,
  storyParagraphs,
  onClose,
  isNewUnlock,
}: BoatUnlockModalProps) {
  const {
    shouldAnimate,
    prefersReducedMotion,
    showShimmer,
    showParticles,
    showBadge,
    canClose,
    contentBaseDelay,
  } = useBoatUnlockAnimation({ isOpen, isNewUnlock });

  const handleClose = () => {
    if (!canClose) return;
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center px-4 py-6"
          initial={{ backgroundColor: "rgba(0, 0, 0, 0)" }}
          animate={{ backgroundColor: "rgba(0, 0, 0, 0.85)" }}
          exit={{ backgroundColor: "rgba(0, 0, 0, 0)" }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          onClick={handleClose}
        >
          <motion.div
            className="relative w-full max-w-[380px] overflow-hidden rounded-[30px] border border-[#f5c518]/45 bg-[#041019]"
            onClick={(event) => event.stopPropagation()}
            initial={{
              scale: prefersReducedMotion ? 0.96 : shouldAnimate ? 0.7 : 0.92,
              opacity: 0,
              boxShadow: "0 0 0px #f5c518",
            }}
            animate={{
              scale: 1,
              opacity: 1,
              boxShadow: shouldAnimate
                ? [
                    "0 0 0px #f5c518",
                    "0 0 40px #f5c518, 0 0 80px #f5c51844",
                  ]
                : "0 18px 60px rgba(0,0,0,0.55)",
            }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{
              delay: shouldAnimate ? 0.1 : 0,
              duration: prefersReducedMotion ? 0.2 : shouldAnimate ? 0.4 : 0.26,
              ease: prefersReducedMotion
                ? "easeOut"
                : shouldAnimate
                  ? [0.34, 1.56, 0.64, 1]
                  : "easeOut",
            }}
          >
            <BoatUnlockParticles active={showParticles} />
            <ShimmerOverlay active={showShimmer} />

            <button
              type="button"
              onClick={handleClose}
              disabled={!canClose}
              aria-label={t("garage.story_close", "Close")}
              className={`absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors ${
                canClose ? "bg-black/45 hover:bg-black/65" : "bg-black/20 opacity-40 cursor-not-allowed"
              }`}
            >
              <X className="h-5 w-5" />
            </button>

            {isNewUnlock && showBadge && (
              <motion.div
                className="absolute right-5 top-5 z-[3]"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.2, 1], opacity: 1 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
              >
                <div className="relative rounded-full bg-gradient-to-r from-[#f5c518] to-[#ff9500] px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] text-slate-950 shadow-[0_0_22px_rgba(245,197,24,0.55)]">
                  {t("garage.new_boat_badge", "NEW BOAT!")}
                  <motion.div
                    aria-hidden="true"
                    className="absolute inset-[-5px] rounded-full border border-[#ffe066]/80"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, ease: "linear", repeat: Infinity }}
                  />
                </div>
              </motion.div>
            )}

            <div className="relative aspect-square bg-[radial-gradient(circle_at_top,rgba(245,197,24,0.22),transparent_45%),linear-gradient(180deg,#0a2234_0%,#03101a_100%)] p-4">
              <motion.div
                className="relative h-full w-full overflow-hidden rounded-[24px]"
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: contentBaseDelay, ease: "easeOut" }}
              >
                <img
                  src={`/assets/fisherman_and_boat/${vehicle.file}`}
                  alt={vehicle.name}
                  className="h-full w-full object-contain"
                />
                <ShimmerOverlay active={showShimmer} className="rounded-[24px]" />
              </motion.div>
            </div>

            <div className="space-y-3 px-5 pb-6 pt-4">
              <motion.h2
                className="text-center text-3xl font-display font-black text-white"
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: contentBaseDelay + 0.1, ease: "easeOut" }}
              >
                {vehicle.name}
              </motion.h2>
              <motion.p
                className="text-center text-sm font-display font-bold uppercase tracking-[0.28em] text-[#ffe066]"
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: contentBaseDelay + 0.15, ease: "easeOut" }}
              >
                {vehicle.captain}
              </motion.p>
              <motion.div
                className="space-y-3"
                initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: contentBaseDelay + 0.2, ease: "easeOut" }}
              >
                {storyParagraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[15px] leading-6 text-slate-100">
                    {paragraph}
                  </p>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
