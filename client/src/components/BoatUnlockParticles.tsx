import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";

const PARTICLE_COLORS = ["#f5c518", "#ffe066", "#fff4b8"];

interface BoatUnlockParticlesProps {
  active: boolean;
}

export function BoatUnlockParticles({ active }: BoatUnlockParticlesProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 14 + (Math.random() - 0.5) * 0.22;
        const distance = 82 + Math.random() * 58;
        const size = 4 + Math.random() * 4;
        const duration = 0.6 + Math.random() * 0.3;
        const delay = Math.random() * 0.12;
        return {
          id: `particle-${index}`,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          size,
          duration,
          delay,
          color: PARTICLE_COLORS[index % PARTICLE_COLORS.length],
          shape: index % 4 === 0 ? "star" : "circle",
        };
      }),
    [],
  );

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute left-1/2 top-1/2"
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
              animate={{
                x: particle.x,
                y: particle.y,
                opacity: [0, 1, 0],
                scale: [0.3, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: particle.duration,
                delay: particle.delay,
                ease: "easeOut",
              }}
            >
              <div
                className={particle.shape === "star" ? "rotate-45" : "rounded-full"}
                style={{
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  backgroundColor: particle.color,
                  boxShadow: `0 0 10px ${particle.color}`,
                  clipPath:
                    particle.shape === "star"
                      ? "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)"
                      : undefined,
                }}
              />
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
