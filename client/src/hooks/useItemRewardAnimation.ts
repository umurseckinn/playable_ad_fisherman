import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export type RewardPhase = "entering" | "idle" | "exiting";

export interface RewardItem {
  id: string;
  name: string;
  imageUrl: string;
  quantity?: number;
}

export function useItemRewardAnimation() {
  const prefersReducedMotion = useReducedMotion();
  const [queue, setQueue] = useState<RewardItem[]>([]);
  const [currentItem, setCurrentItem] = useState<RewardItem | null>(null);
  const [phase, setPhase] = useState<RewardPhase>("entering");
  const [isAnimating, setIsAnimating] = useState(false);
  const [canAdvance, setCanAdvance] = useState(true);

  useEffect(() => {
    if (currentItem || queue.length === 0 || !canAdvance) return;
    const nextTimer = window.setTimeout(() => {
      setCurrentItem(queue[0]);
      setQueue((prev) => prev.slice(1));
      setPhase("entering");
      setIsAnimating(true);
    }, 0);

    return () => window.clearTimeout(nextTimer);
  }, [canAdvance, currentItem, queue]);

  useEffect(() => {
    if (!currentItem) return;
    const idleTimer = window.setTimeout(
      () => setPhase("idle"),
      prefersReducedMotion ? 200 : 1700,
    );
    return () => window.clearTimeout(idleTimer);
  }, [currentItem, prefersReducedMotion]);

  const enqueue = useCallback((item: RewardItem) => {
    setQueue((prev) => [...prev, item]);
  }, []);

  const dismiss = useCallback(() => {
    if (!currentItem || phase !== "idle") return;
    setPhase("exiting");
    setIsAnimating(false);
    window.setTimeout(() => {
      setCurrentItem(null);
      setCanAdvance(false);
      window.setTimeout(() => setCanAdvance(true), 150);
    }, 280);
  }, [currentItem, phase]);

  return {
    currentItem,
    queue,
    phase,
    isAnimating,
    enqueue,
    dismiss,
    prefersReducedMotion: Boolean(prefersReducedMotion),
  };
}
