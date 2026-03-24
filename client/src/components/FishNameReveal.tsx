import { motion } from "framer-motion";
import { AutoShrinkText } from "@/components/ui/AutoShrinkText";

interface FishNameRevealProps {
  title: string;
  subtitle: string;
  titleDelay: number;
  subtitleDelay: number;
  quantity?: number;
  quantityDelay?: number;
}

export function FishNameReveal({
  title,
  subtitle,
  titleDelay,
  subtitleDelay,
  quantity,
  quantityDelay,
}: FishNameRevealProps) {
  return (
    <div className="w-full space-y-3 text-center">
      <div className="relative overflow-hidden">
        <div
          style={{
            animation: `slideInLeft 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${titleDelay}s both`,
          }}
        >
          <h2 className="text-4xl font-display font-black text-white drop-shadow-[0_0_18px_rgba(0,0,0,0.45)]">
            <AutoShrinkText maxFontSize={38}>{title}</AutoShrinkText>
          </h2>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div
          style={{
            animation: `slideInLeft 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${subtitleDelay}s both`,
          }}
        >
          <p className="text-sm font-bold tracking-[0.16em] text-white/90">
            {subtitle}
          </p>
        </div>
      </div>

      {quantity && quantity > 1 && (
        <motion.div
          className="mx-auto inline-flex rounded-full bg-white/12 px-4 py-1.5 text-sm font-black text-white shadow-[0_0_18px_rgba(255,255,255,0.16)]"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.1, 1], opacity: 1 }}
          transition={{ duration: 0.35, delay: quantityDelay ?? subtitleDelay + 0.1 }}
        >
          x{quantity}
        </motion.div>
      )}
      <style>{`
        @keyframes slideInLeft {
          from { transform: translateX(-110%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
