import { AnimatePresence, motion } from "framer-motion";

interface ShimmerOverlayProps {
  active: boolean;
  className?: string;
}

export function ShimmerOverlay({ active, className = "" }: ShimmerOverlayProps) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="shimmer"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-y-[-20%] left-[-55%] w-[65%]"
            style={{
              background:
                "linear-gradient(105deg, transparent 40%, rgba(255,220,80,0.35) 50%, transparent 60%)",
            }}
            initial={{ x: "-100%" }}
            animate={{ x: "200%" }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
