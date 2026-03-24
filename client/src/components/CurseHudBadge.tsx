import React from "react";
import { type CurseType } from "@/game/types";
import { getCursePresentation } from "@/components/cursePresentation";
import { useCurseBadge } from "@/hooks/useCurseBadge";

interface CurseHudBadgeProps {
  curse: CurseType;
}

export const CurseHudBadge: React.FC<CurseHudBadgeProps> = ({ curse }) => {
  const { renderedCurse, isVisible, animationKey, shouldRender } = useCurseBadge(curse);

  if (!shouldRender) {
    return null;
  }

  const presentation = getCursePresentation(renderedCurse);
  const Icon = presentation.icon;

  return (
    <div
      key={`${renderedCurse}-${animationKey}`}
      className={`pointer-events-none transition-all duration-300 ease-out ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
      }`}
    >
      <div
        className="curse-pill-glass flex items-center gap-2.5 rounded-full border px-3 py-2 shadow-2xl"
        style={{
          borderColor: `${presentation.accent}66`,
          boxShadow: presentation.badgeShadow,
        }}
      >
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full border"
          style={{
            borderColor: `${presentation.accent}66`,
            background: presentation.accentSoft,
            boxShadow: `0 0 18px ${presentation.accentGlow}`,
          }}
        >
          <Icon
            className="h-4 w-4"
            style={{
              color: presentation.accent,
              filter: `drop-shadow(0 0 6px ${presentation.accentGlow})`,
            }}
          />
        </div>
        <div className="min-w-0">
          <div
            className="font-mobile-condensed truncate text-[11px] leading-none"
            style={{
              color: presentation.accent,
              textShadow: presentation.titleShadow,
            }}
          >
            {presentation.title}
          </div>
        </div>
      </div>
    </div>
  );
};
