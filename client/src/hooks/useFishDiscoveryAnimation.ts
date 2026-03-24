import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export type DiscoveryPhase = "entering" | "idle" | "dismissing" | "exiting";

export function useFishDiscoveryAnimation(onDismissed: () => void) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<DiscoveryPhase>("entering");
  const [isAnimating, setIsAnimating] = useState(true);

  useEffect(() => {
    setPhase("entering");
    setIsAnimating(true);

    const idleTimer = window.setTimeout(
      () => setPhase("idle"),
      prefersReducedMotion ? 220 : 2000,
    );

    return () => window.clearTimeout(idleTimer);
  }, [prefersReducedMotion]);

  const dismiss = useCallback(() => {
    if (phase !== "idle") return;
    setPhase("dismissing");
    window.setTimeout(() => {
      setPhase("exiting");
      setIsAnimating(false);
      window.setTimeout(() => {
        onDismissed();
      }, 280);
    }, 200);
  }, [onDismissed, phase]);

  return { phase, isAnimating, dismiss, prefersReducedMotion: Boolean(prefersReducedMotion) };
}
