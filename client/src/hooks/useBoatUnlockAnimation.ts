import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface UseBoatUnlockAnimationOptions {
  isOpen: boolean;
  isNewUnlock: boolean;
}

export function useBoatUnlockAnimation({
  isOpen,
  isNewUnlock,
}: UseBoatUnlockAnimationOptions) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = Boolean(isOpen && isNewUnlock && !prefersReducedMotion);

  const [showShimmer, setShowShimmer] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const [canClose, setCanClose] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      setShowShimmer(false);
      setShowParticles(false);
      setShowBadge(false);
      setCanClose(true);
      return;
    }

    if (!shouldAnimate) {
      setShowShimmer(false);
      setShowParticles(false);
      setShowBadge(Boolean(isNewUnlock && !prefersReducedMotion));
      setCanClose(true);
      return;
    }

    setCanClose(false);
    setShowShimmer(false);
    setShowParticles(false);
    setShowBadge(false);

    const shimmerTimer = window.setTimeout(() => {
      setShowShimmer(true);
      setShowParticles(true);
    }, 500);
    const particlesOffTimer = window.setTimeout(() => {
      setShowParticles(false);
    }, 1400);
    const shimmerOffTimer = window.setTimeout(() => {
      setShowShimmer(false);
    }, 1250);
    const badgeTimer = window.setTimeout(() => {
      setShowBadge(true);
    }, 800);
    const closeTimer = window.setTimeout(() => {
      setCanClose(true);
    }, 1500);

    return () => {
      window.clearTimeout(shimmerTimer);
      window.clearTimeout(particlesOffTimer);
      window.clearTimeout(shimmerOffTimer);
      window.clearTimeout(badgeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [isNewUnlock, isOpen, prefersReducedMotion, shouldAnimate]);

  return useMemo(
    () => ({
      shouldAnimate,
      prefersReducedMotion: Boolean(prefersReducedMotion),
      showShimmer,
      showParticles,
      showBadge,
      canClose,
      contentBaseDelay: shouldAnimate ? 0.6 : 0.05,
    }),
    [canClose, prefersReducedMotion, shouldAnimate, showBadge, showParticles, showShimmer],
  );
}
