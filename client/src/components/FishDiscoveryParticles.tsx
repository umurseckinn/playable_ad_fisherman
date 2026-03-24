import { useMemo } from "react";
import { motion } from "framer-motion";
import { type FishTheme, type ParticleShape } from "@/constants/fishThemes";
import { zIndexLevels } from "@/constants/zIndexLevels";

interface FishDiscoveryParticlesProps {
  active: boolean;
  theme: FishTheme;
}

function shapeStyle(shape: ParticleShape, color: string, size: number) {
  const base = {
    width: `${size}px`,
    height: `${size}px`,
    backgroundColor: color,
    boxShadow: `0 0 14px ${color}`,
  } as const;

  if (shape === "diamond") {
    return { ...base, transform: "rotate(45deg)" };
  }
  if (shape === "bubble") {
    return { ...base, borderRadius: "999px", border: `1px solid ${color}`, backgroundColor: "transparent" };
  }
  if (shape === "sparkle" || shape === "star") {
    return {
      ...base,
      clipPath:
        "polygon(50% 0%, 62% 34%, 98% 34%, 69% 56%, 79% 91%, 50% 71%, 21% 91%, 31% 56%, 2% 34%, 38% 34%)",
    };
  }
  return { ...base, borderRadius: "999px" };
}

export function FishDiscoveryParticles({ active, theme }: FishDiscoveryParticlesProps) {
  if (!active) return null;

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => {
        let angle = (360 / 24) * index + (Math.random() * 18 - 9);
        let distance = 90 + Math.random() * 95;
        let duration = 0.7 + Math.random() * 0.6;
        let delay = Math.random() * 0.15;
        let size = 5 + Math.random() * 11;
        let shape = theme.particleShapes[index % theme.particleShapes.length];
        let linger = false;

        if (theme.particleMode === "bubbles") {
          angle = 230 + Math.random() * 80;
          distance = 60 + Math.random() * 140;
          duration = 1.2 + Math.random() * 1.0;
          delay = Math.random() * 0.4;
          linger = Math.random() > 0.68;
          if (linger) {
            duration = 2.0 + Math.random() * 0.4;
          }
          size = Math.random() > 0.66 ? 10 + Math.random() * 6 : 4 + Math.random() * 4;
          shape = "bubble";
        }

        if (theme.particleMode === "lava") {
          angle = Math.random() * 180;
          duration = 0.4 + Math.random() * 0.4;
        }
        if (theme.particleMode === "leaf") {
          angle = 120 + Math.random() * 160;
          duration = 0.9 + Math.random() * 0.5;
        }
        if (theme.particleMode === "moon") {
          distance = 0;
          duration = 0.8 + Math.random() * 0.5;
        }
        if (theme.particleMode === "mushroom") {
          angle = index < 10 ? Math.random() * 90 : 90 + Math.random() * 270;
          delay = index < 10 ? Math.random() * 0.05 : 0.15 + Math.random() * 0.15;
        }
        if (theme.particleMode === "sakura") {
          angle = 180 + Math.random() * 180;
        }
        if (theme.particleMode === "tide") {
          angle = Math.random() > 0.5 ? Math.random() * 90 : 270 + Math.random() * 90;
        }
        if (theme.particleMode === "zap") {
          angle = (360 / 24) * index;
          distance = 120 + Math.random() * 120;
          duration = 0.4 + Math.random() * 0.3;
        }

        return {
          id: `fish-particle-${index}`,
          angle,
          distance,
          duration,
          delay,
          size,
          color: theme.particleColors[index % theme.particleColors.length],
          shape,
          rotate: Math.random() * 360 - 180,
          linger,
        };
      }),
    [theme.particleMode, theme.particleColors, theme.particleShapes],
  );

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: zIndexLevels.fishDiscoveryParticles }}
    >
      {particles.map((particle) => {
        const radians = (particle.angle * Math.PI) / 180;
        const x = Math.cos(radians) * particle.distance;
        const y = Math.sin(radians) * particle.distance;
        const isMoon = theme.particleMode === "moon";
        const isBubbles = theme.particleMode === "bubbles";

        return (
          <motion.div
            key={particle.id}
            className="absolute left-1/2 top-1/2"
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
            animate={
              isMoon
                ? { opacity: [0, 1, 0], scale: [0.4, 1, 0.3] }
                : isBubbles
                  ? {
                      x: [0, x * 0.5, x],
                      y: [0, y * 0.4, y],
                      opacity: particle.linger ? [0, 1, 1, 0] : [0, 1, 0],
                      scale: particle.linger ? [0.4, 1, 1, 0.2] : [0.4, 1, 0],
                      rotate: 0,
                    }
                  : { x, y, opacity: [0, 1, 0], scale: [0.4, 1, 0], rotate: particle.rotate }
            }
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              ease: "easeOut",
            }}
          >
            <div style={shapeStyle(particle.shape, particle.color, particle.size)} />
          </motion.div>
        );
      })}
    </div>
  );
}
