import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { type ItemTheme } from "@/constants/itemThemes";
import { type ParticleShape } from "@/constants/fishThemes";
import { zIndexLevels } from "@/constants/zIndexLevels";

interface ItemRewardParticlesProps {
  active: boolean;
  theme: ItemTheme;
}

function rewardShapeStyle(shape: ParticleShape, color: string, size: number) {
  const base = {
    width: `${size}px`,
    height: `${size}px`,
    backgroundColor: color,
    boxShadow: `0 0 14px ${color}`,
  } as const;

  if (shape === "diamond") return { ...base, transform: "rotate(45deg)" };
  if (shape === "bubble") return { ...base, borderRadius: "999px", border: `1px solid ${color}`, backgroundColor: "transparent" };
  if (shape === "sparkle" || shape === "star") {
    return {
      ...base,
      clipPath:
        "polygon(50% 0%, 62% 34%, 98% 34%, 69% 56%, 79% 91%, 50% 71%, 21% 91%, 31% 56%, 2% 34%, 38% 34%)",
    };
  }
  return { ...base, borderRadius: "999px" };
}

export function ItemRewardParticles({ active, theme }: ItemRewardParticlesProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => {
        let angle = (360 / 18) * index;
        if (theme.animationStyle === "spin_land") {
          angle = 180 + Math.random() * 180;
        }
        if (theme.animationStyle === "float_up") {
          angle = Math.random() > 0.5 ? Math.random() * 90 : 270 + Math.random() * 90;
        }
        return {
          id: `reward-particle-${index}`,
          angle,
          distance: 70 + Math.random() * 110,
          duration: 0.55 + Math.random() * 0.45,
          delay: Math.random() * 0.12,
          size: 4 + Math.random() * 10,
          color: theme.particleColors[index % theme.particleColors.length],
          shape: theme.particleShapes[index % theme.particleShapes.length],
        };
      }),
    [theme],
  );

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none absolute inset-0" style={{ zIndex: zIndexLevels.itemRewardParticles }}>
          {particles.map((particle) => {
            const radians = (particle.angle * Math.PI) / 180;
            const x = Math.cos(radians) * particle.distance;
            const y = Math.sin(radians) * particle.distance;
            return (
              <motion.div
                key={particle.id}
                className="absolute left-1/2 top-1/2"
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
                animate={{ x, y, opacity: [0, 1, 0], scale: [0.4, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: particle.duration, delay: particle.delay, ease: "easeOut" }}
              >
                <div style={rewardShapeStyle(particle.shape, particle.color, particle.size)} />
              </motion.div>
            );
          })}

          {theme.animationStyle === "float_up" &&
            Array.from({ length: 6 }, (_, index) => (
              <motion.div
                key={`ambient-bubble-${index}`}
                className="absolute bottom-[-20px] rounded-full border border-cyan-100/60"
                style={{
                  left: `${12 + index * 14}%`,
                  width: `${10 + (index % 3) * 5}px`,
                  height: `${10 + (index % 3) * 5}px`,
                  zIndex: zIndexLevels.itemRewardParticles,
                }}
                animate={{ y: [-10, -260], opacity: [0, 0.6, 0] }}
                transition={{ duration: 2 + index * 0.35, repeat: Infinity, ease: "easeOut" }}
              />
            ))}
        </div>
      )}
    </AnimatePresence>
  );
}
