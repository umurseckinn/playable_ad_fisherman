import { useEffect, useState } from "react";
import { type CurseType } from "@/game/types";

export function useCurseBadge(activeCurse: CurseType) {
  const [renderedCurse, setRenderedCurse] = useState<CurseType>(activeCurse);
  const [isVisible, setIsVisible] = useState(activeCurse !== "none");
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    let hideTimer: number | undefined;
    let showTimer: number | undefined;

    if (activeCurse === "none") {
      setIsVisible(false);
      hideTimer = window.setTimeout(() => {
        setRenderedCurse("none");
      }, 220);
    } else {
      setRenderedCurse(activeCurse);
      setIsVisible(false);
      showTimer = window.setTimeout(() => {
        setAnimationKey((prev) => prev + 1);
        setIsVisible(true);
      }, 24);
    }

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(showTimer);
    };
  }, [activeCurse]);

  return {
    renderedCurse,
    isVisible,
    animationKey,
    shouldRender: renderedCurse !== "none",
  };
}
