import React from "react";
import { type CurseType } from "@/game/types";
import { t } from "@/lib/i18n";
import { AutoShrinkText } from "@/components/ui/AutoShrinkText";
import { getCurseActionLabel, getCursePresentation } from "@/components/cursePresentation";

interface CursedLevelCardProps {
  curse: CurseType;
  onClose: () => void;
}

export const CursedLevelCard: React.FC<CursedLevelCardProps> = ({ curse, onClose }) => {
  const presentation = getCursePresentation(curse);
  const Icon = presentation.icon;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 px-4 py-5 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-[min(90vw,22rem)] overflow-hidden rounded-[30px] border border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
        style={{
          aspectRatio: "3 / 4",
          maxHeight: "78dvh",
          backgroundImage: `url(${presentation.artPath})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,15,30,0.35)_0%,rgba(10,15,30,0.48)_42%,rgba(0,0,0,0.84)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(0,160,255,0.18),transparent_32%)]" />

        <div className="relative flex h-full flex-col justify-between p-4 text-white">
          <div className="space-y-3">
            <div className="curse-deep-glass rounded-[24px] p-3">
              <div className="mb-2 flex items-start gap-3">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px] border"
                  style={{
                    borderColor: `${presentation.accent}88`,
                    background: presentation.accentSoft,
                    boxShadow: `0 0 20px ${presentation.accentGlow}`,
                  }}
                >
                  <Icon
                    className="h-6 w-6"
                    style={{
                      color: presentation.accent,
                      filter: `drop-shadow(0 0 8px ${presentation.accentGlow})`,
                    }}
                  />
                </div>

                <div className="min-w-0">
                  <div className="text-[10px] font-black uppercase tracking-[0.26em] text-white/55">
                    {t("curses.card.label", "Cursed Level")}
                  </div>
                  <h2
                    className="mt-1 font-display text-[1.7rem] font-black leading-[0.95]"
                    style={{
                      color: presentation.accent,
                      textShadow: presentation.titleShadow,
                    }}
                  >
                    <AutoShrinkText maxFontSize={28}>{presentation.title}</AutoShrinkText>
                  </h2>
                </div>
              </div>

              <p className="text-[13px] leading-[1.45] text-slate-100/88 line-clamp-6">
                {presentation.story}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {presentation.stats.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {presentation.stats.slice(0, 4).map((stat) => (
                  <div
                    key={`${stat.label}-${stat.value}`}
                    className="curse-deep-glass rounded-[18px] border px-3 py-2.5"
                    style={{ borderColor: `${presentation.accent}33` }}
                  >
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/45">
                      {stat.label}
                    </div>
                    <div className="mt-1 text-[11px] font-semibold leading-[1.2] text-white/90">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="curse-deep-glass rounded-[22px] px-3 py-3">
              <button
                onClick={onClose}
                className="w-full rounded-full border bg-transparent px-4 py-3 text-center transition-transform duration-200 hover:scale-[1.01] active:scale-[0.98]"
                style={{
                  borderColor: `${presentation.accent}99`,
                  boxShadow: `0 0 22px ${presentation.accentGlow}`,
                }}
              >
                <span
                  className="font-mobile-condensed text-[13px]"
                  style={{
                    color: presentation.accent,
                    textShadow: presentation.titleShadow,
                  }}
                >
                  {getCurseActionLabel()}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
