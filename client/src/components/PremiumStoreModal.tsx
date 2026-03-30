import React, { useMemo, useState } from "react";
import { Crown, ShoppingCart, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BoosterPurchaseModal, type BoosterType, type PurchasePackage } from "@/components/BoosterPurchaseModal";
import { AdFreeInfoModal } from "@/components/AdFreeInfoModal";
import { AutoShrinkText } from "@/components/ui/AutoShrinkText";
import {
  getRevenueCatPriceLabel,
  type RevenueCatPriceCatalog,
} from "@/hooks/useRevenueCatPriceCatalog";
import { t } from "@/lib/i18n";
import { getRevenueCatSingleBoosterOfferingId } from "@/services/RevenueCatCatalog";

export type PremiumStoreTab = "bundles" | "gold" | "pass_cards" | "boosters";
export type PremiumBundleId = "fishermans_start" | "sailors_voyage_pack" | "captains_fleet_chest" | "admirals_legend_bundle";

export interface PremiumStorePurchaseResult {
  success: boolean;
  title: string;
  message: string;
  tone?: "success" | "bonus" | "error";
}

type MaybeAsyncPurchaseResult =
  | PremiumStorePurchaseResult
  | null
  | Promise<PremiumStorePurchaseResult | null>;

export interface PremiumBoosterOffer {
  kind: "single" | "all";
  boosterType?: BoosterType;
  amount: number;
  cost: number;
  currency: "usd" | "doubloons";
  packLabel: string;
}

interface PremiumStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  balances: {
    doubloons: number;
    passCards: number;
      boosters: Record<BoosterType, number>;
  };
  premiumActive: boolean;
  onBundlePurchase: (bundleId: PremiumBundleId) => MaybeAsyncPurchaseResult;
  onGoldPurchase: (amount: number, priceLabel: string) => MaybeAsyncPurchaseResult;
  onPassCardPurchase: (amount: number, priceLabel: string) => MaybeAsyncPurchaseResult;
  onBoosterPurchase: (offer: PremiumBoosterOffer) => MaybeAsyncPurchaseResult;
  onPremiumPurchase: (plan: "monthly" | "yearly") => MaybeAsyncPurchaseResult;
  priceCatalog?: RevenueCatPriceCatalog;
}

interface ContentVisual {
  imageSrc: string;
  count: string;
}

interface BundleCardData {
  id: PremiumBundleId;
  title: string;
  subtitle: string;
  imageSrc: string;
  priceLabel: string;
  badge?: string;
  badgeTone?: "gold" | "blue" | "orange";
  contents: ContentVisual[];
  detailLines: string[];
}

const BOOSTER_META: Record<
  BoosterType,
  { imageSrc: string; label: string; accent: string; glow: string }
> = {
  harpoon: {
    imageSrc: "/assets/boosters/harpoon.png",
    label: t("common.harpoon", "Harpoon"),
    accent: "#FFD700",
    glow: "rgba(255,215,0,0.18)",
  },
  net: {
    imageSrc: "/assets/boosters/net.png",
    label: t("common.net", "Net"),
    accent: "#22d3ee",
    glow: "rgba(34,211,238,0.18)",
  },
  tnt: {
    imageSrc: "/assets/boosters/tnt.png",
    label: t("common.tnt", "TNT"),
    accent: "#fb7185",
    glow: "rgba(251,113,133,0.18)",
  },
  anchor: {
    imageSrc: "/assets/boosters/the_anchor.png",
    label: t("common.anchor_booster", "Anchor"),
    accent: "#cbd5e1",
    glow: "rgba(203,213,225,0.18)",
  },
};

const toneStyles: Record<NonNullable<PremiumStorePurchaseResult["tone"]>, React.CSSProperties> = {
  success: {
    border: "1px solid rgba(34,197,94,0.35)",
    background: "linear-gradient(135deg, rgba(34,197,94,0.15), rgba(16,185,129,0.08))",
    color: "#dcfce7",
  },
  bonus: {
    border: "1px solid rgba(255,215,0,0.35)",
    background: "linear-gradient(135deg, rgba(255,215,0,0.18), rgba(255,165,0,0.08))",
    color: "#fff4bf",
  },
  error: {
    border: "1px solid rgba(248,113,113,0.35)",
    background: "linear-gradient(135deg, rgba(248,113,113,0.18), rgba(239,68,68,0.08))",
    color: "#ffe2e2",
  },
};

function badgeStyle(theme: "gold" | "blue" | "orange" = "gold"): React.CSSProperties {
  if (theme === "blue") {
    return {
      background: "linear-gradient(90deg, #22d3ee, #0ea5e9)",
      color: "#fff",
      boxShadow: "0 8px 18px rgba(34,211,238,0.35)",
    };
  }

  if (theme === "orange") {
    return {
      background: "linear-gradient(90deg, #FF8C00, #FF6000)",
      color: "#fff",
      boxShadow: "0 8px 18px rgba(255,120,0,0.35)",
    };
  }

  return {
    background: "linear-gradient(90deg, #FFD700, #FFA500)",
    color: "#000",
    boxShadow: "0 8px 18px rgba(255,215,0,0.35)",
  };
}

function CompactWalletStat({
  imageSrc,
  value,
  onClick,
}: {
  imageSrc: string;
  value: string;
  onClick?: () => void;
}) {
  const content = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "9px 12px",
        borderRadius: "16px",
        background: "rgba(15,23,42,0.72)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 10px 24px rgba(0,0,0,0.18)",
      }}
    >
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "12px",
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <img src={imageSrc} alt="" style={{ width: "24px", height: "24px", objectFit: "contain" }} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ color: "#fff", fontSize: "15px", fontWeight: 900, lineHeight: 1.15 }}>{value}</div>
      </div>
    </div>
  );

  if (!onClick) return content;

  return (
    <button
      onClick={onClick}
      style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
    >
      {content}
    </button>
  );
}

function BundleContentChip({ imageSrc, count }: ContentVisual) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", minWidth: "42px" }}>
      <div
        style={{
          width: "34px",
          height: "34px",
          borderRadius: "11px",
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <img src={imageSrc} alt="" style={{ maxWidth: "36px", maxHeight: "36px", objectFit: "contain" }} />
      </div>
      <div style={{ color: "#fff7d1", fontSize: "10px", fontWeight: 900, letterSpacing: "-0.02em" }}>{count}</div>
    </div>
  );
}

function HeroBundleCard({
  bundle,
  onClick,
}: {
  bundle: BundleCardData;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        borderRadius: "28px",
        overflow: "hidden",
        background: "rgba(15,23,42,0.68)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
        textAlign: "left",
        cursor: "pointer",
      }}
    >
      <div style={{ position: "relative" }}>
        {bundle.badge ? (
          <div
            style={{
              position: "absolute",
              top: "12px",
              left: "12px",
              zIndex: 3,
              borderRadius: "999px",
              padding: "5px 10px",
              fontSize: "10px",
              fontWeight: 900,
              letterSpacing: "0.08em",
              ...badgeStyle(bundle.badgeTone ?? "gold"),
            }}
          >
            {bundle.badge}
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            zIndex: 3,
            borderRadius: "999px",
            padding: "6px 12px",
            background: "rgba(15,23,42,0.84)",
            color: "#fff7d1",
            fontSize: "13px",
            fontWeight: 900,
            boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {bundle.priceLabel}
        </div>

        <div style={{ aspectRatio: "1 / 1", position: "relative" }}>
          <img
            src={bundle.imageSrc}
            alt={bundle.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(15,23,42,0.06) 0%, rgba(15,23,42,0.02) 48%, rgba(15,23,42,0.72) 82%, rgba(15,23,42,0.92) 100%)",
            }}
          />

          <div
            style={{
              position: "absolute",
              left: "14px",
              right: "14px",
              bottom: "92px",
              zIndex: 2,
            }}
          >
            <div style={{ color: "#ffffff", fontSize: "20px", fontWeight: 900, lineHeight: 1.05, textShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
              {bundle.title}
            </div>
            <div
              style={{
                color: "rgba(219,234,254,0.94)",
                fontSize: "10px",
                fontWeight: 800,
                marginTop: "4px",
                lineHeight: 1.2,
                maxWidth: "86%",
                textShadow: "0 4px 12px rgba(0,0,0,0.32)",
              }}
            >
              {bundle.subtitle}
            </div>
          </div>

          <div
            style={{
              position: "absolute",
              left: "10px",
              right: "10px",
              bottom: "10px",
              zIndex: 2,
              borderRadius: "18px",
              padding: "10px 12px",
              background: "rgba(15,23,42,0.78)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "8px",
              overflowX: "auto",
            }}
          >
            {bundle.contents.map((item) => (
              <BundleContentChip
                key={`${bundle.id}-${item.imageSrc}-${item.count}`}
                imageSrc={item.imageSrc}
                count={item.count}
              />
            ))}
          </div>
        </div>
      </div>
    </button>
  );
}

function BundleDetailModal({
  bundle,
  onClose,
  onPurchase,
}: {
  bundle: BundleCardData | null;
  onClose: () => void;
  onPurchase: (bundleId: PremiumBundleId) => void;
}) {
  if (!bundle) return null;

  return (
    <div className="fixed inset-0 z-[540] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div
        className="relative w-full max-w-[420px] overflow-hidden rounded-[30px] border p-5 shadow-[0_28px_90px_rgba(0,0,0,0.55)]"
        style={{
          borderColor: "rgba(250,204,21,0.24)",
          background: "linear-gradient(180deg, #050505 0%, #111111 54%, #050505 100%)",
        }}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/70"
        >
          <X className="h-5 w-5" />
        </button>

        <img
          src={bundle.imageSrc}
          alt={bundle.title}
          className="h-auto w-full rounded-[24px] border border-amber-300/20 object-cover"
        />

        <div className="mt-4 text-center">
          <div className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
            {t("ui.premium_store.bundle_detail_badge", "PREMIUM BUNDLE")}
          </div>
          <h3 className="mt-2 text-[28px] font-black leading-none text-amber-50">
            <AutoShrinkText maxFontSize={28}>{bundle.title}</AutoShrinkText>
          </h3>
        </div>

        <div className="mt-4 rounded-[22px] border border-amber-300/16 bg-black/55 p-4">
          <div className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-amber-300">
            {t("ui.premium_store.bundle_contents_title", "Bundle Contents")}
          </div>
          <div className="space-y-2">
            {bundle.detailLines.map((line) => (
              <div key={`${bundle.id}-${line}`} className="flex items-start gap-2 text-sm font-semibold text-amber-50">
                <span className="mt-[2px] text-amber-300">•</span>
              <span style={{ fontWeight: 800 }}>{line}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => onPurchase(bundle.id)}
          className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] border border-amber-300/30 bg-[linear-gradient(135deg,#facc15,#f59e0b)] text-base font-black text-slate-950 shadow-[0_16px_28px_rgba(245,158,11,0.35)]"
        >
          {t("ui.premium_store.buy_bundle_btn", "Buy for {price}", { price: bundle.priceLabel })}
        </button>
      </div>
    </div>
  );
}

function StandardOfferButton({
  title,
  subtitle,
  amountLabel,
  priceLabel,
  imageSrc,
  badge,
  accent = "gold",
  onClick,
}: {
  title: string;
  subtitle: string;
  amountLabel: string;
  priceLabel: string;
  imageSrc: string;
  badge?: string;
  accent?: "gold" | "blue" | "orange";
  onClick: () => void;
}) {
  const isBlue = accent === "blue";
  const isOrange = accent === "orange";
  const highlighted = Boolean(badge);

  const wrapperStyle = isBlue
    ? {
        border: highlighted ? "1.5px solid rgba(34,211,238,0.6)" : "1px solid rgba(34,211,238,0.24)",
        background: highlighted
          ? "linear-gradient(135deg, rgba(34,211,238,0.12), rgba(14,165,233,0.08))"
          : "rgba(255,255,255,0.04)",
      }
    : isOrange
      ? {
          border: highlighted ? "1.5px solid rgba(255,140,0,0.6)" : "1px solid rgba(255,140,0,0.24)",
          background: highlighted
            ? "linear-gradient(135deg, rgba(255,140,0,0.14), rgba(255,96,0,0.08))"
            : "rgba(255,255,255,0.04)",
        }
      : {
          border: highlighted ? "1.5px solid rgba(255,215,0,0.6)" : "1px solid rgba(255,215,0,0.18)",
          background: highlighted
            ? "linear-gradient(135deg, rgba(255,215,0,0.12), rgba(255,165,0,0.08))"
            : "rgba(255,255,255,0.04)",
        };

  const priceStyle = isBlue
    ? { background: highlighted ? "linear-gradient(135deg, #06b6d4, #0891b2)" : "linear-gradient(135deg, rgba(34,211,238,0.25), rgba(14,165,233,0.15))", color: highlighted ? "#fff" : "#22d3ee" }
    : isOrange
      ? { background: highlighted ? "linear-gradient(135deg, #FF8C00, #FF6000)" : "linear-gradient(135deg, rgba(255,140,0,0.25), rgba(255,96,0,0.15))", color: highlighted ? "#fff" : "#FFB060" }
      : { background: highlighted ? "linear-gradient(135deg, #FFD700, #FFA500)" : "linear-gradient(135deg, rgba(255,215,0,0.25), rgba(255,165,0,0.15))", color: highlighted ? "#000" : "#FFD700" };

  return (
    <div style={{ position: "relative" }}>
      {badge ? (
        <div
          style={{
            position: "absolute",
            top: "-10px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 2,
            borderRadius: "999px",
            padding: "3px 12px",
            fontSize: "10px",
            fontWeight: 800,
            letterSpacing: "1px",
            whiteSpace: "nowrap",
            ...badgeStyle(accent),
          }}
        >
          {badge}
        </div>
      ) : null}

      <button
        onClick={onClick}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          padding: highlighted ? "18px 14px 14px" : "12px 14px",
          marginTop: highlighted ? "8px" : "0",
          borderRadius: "16px",
          cursor: "pointer",
          ...wrapperStyle,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flex: 1, minWidth: 0 }}>
          <div
            style={{
              width: highlighted ? "48px" : "42px",
              height: highlighted ? "48px" : "42px",
              borderRadius: "12px",
              background: isBlue ? "rgba(34,211,238,0.15)" : isOrange ? "rgba(255,140,0,0.15)" : "rgba(255,215,0,0.15)",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <img
              src={imageSrc}
              alt=""
              style={{
                width: highlighted ? "32px" : "28px",
                height: highlighted ? "32px" : "28px",
                objectFit: "contain",
                filter: highlighted ? "drop-shadow(0 0 6px rgba(255,255,255,0.24))" : "drop-shadow(0 0 3px rgba(255,255,255,0.18))",
              }}
            />
          </div>

          <div style={{ textAlign: "left", minWidth: 0 }}>
            <div style={{ color: "rgba(255,255,255,0.88)", fontWeight: highlighted ? 800 : 700, fontSize: highlighted ? "13px" : "12px", lineHeight: 1.2 }}>
              {title}
            </div>
            <div style={{ color: "rgba(180,210,255,0.78)", fontSize: "11px", marginTop: "2px", lineHeight: 1.25, fontWeight: 800 }}>
              {subtitle}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "6px" }}>
              <img src={imageSrc} alt="" style={{ width: "14px", height: "14px", objectFit: "contain" }} />
              <span style={{ color: isBlue ? "#22d3ee" : isOrange ? "#FFB060" : "#FFD700", fontWeight: 800, fontSize: highlighted ? "16px" : "14px" }}>
                {amountLabel}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            flexShrink: 0,
            marginLeft: "10px",
            padding: "8px 14px",
            borderRadius: "10px",
            fontWeight: 800,
            fontSize: "15px",
            ...priceStyle,
          }}
        >
          {priceLabel}
        </div>
      </button>
    </div>
  );
}

export function PremiumStoreModal({
  isOpen,
  onClose,
  balances,
  premiumActive,
  onBundlePurchase,
  onGoldPurchase,
  onPassCardPurchase,
  onBoosterPurchase,
  onPremiumPurchase,
  priceCatalog = {},
}: PremiumStoreModalProps) {
  const [activeTab, setActiveTab] = useState<PremiumStoreTab>("bundles");
  const [feedback, setFeedback] = useState<PremiumStorePurchaseResult | null>(null);
  const [selectedBoosterType, setSelectedBoosterType] = useState<BoosterType | null>(null);
  const [showAdFreeInfo, setShowAdFreeInfo] = useState(false);
  const [selectedBundle, setSelectedBundle] = useState<BundleCardData | null>(null);
  const [isProcessingPurchase, setIsProcessingPurchase] = useState(false);
  const safeTop = "env(safe-area-inset-top, 0px)";
  const safeRight = "env(safe-area-inset-right, 0px)";
  const safeBottom = "env(safe-area-inset-bottom, 0px)";
  const safeLeft = "env(safe-area-inset-left, 0px)";
  const modalVerticalInset = `calc(${safeTop} + ${safeBottom} + 56px)`;
  const modalHorizontalInset = `calc(${safeLeft} + ${safeRight} + 24px)`;
  const monthlyPriceLabel = getRevenueCatPriceLabel(priceCatalog, "ad_free_monthly", "$4.99");
  const yearlyPriceLabel = getRevenueCatPriceLabel(priceCatalog, "ad_free_yearly", "$34.99");
  const selectedBoosterSinglePriceLabel = getRevenueCatPriceLabel(
    priceCatalog,
    getRevenueCatSingleBoosterOfferingId(selectedBoosterType ?? "harpoon"),
    "$0.99",
  );
  const boosterPriceLabels = {
    single: selectedBoosterSinglePriceLabel,
    epicPack: getRevenueCatPriceLabel(priceCatalog, "booster_epic_pack", "$3.99"),
    megaPack: getRevenueCatPriceLabel(priceCatalog, "booster_mega_pack", "$7.99"),
  };
  const monthlyPlanLabel = t(
    "ui.premium_store.ad_free_unlock_monthly",
    "Monthly for {price}",
    { price: monthlyPriceLabel },
  );
  const yearlyPlanLabel = t(
    "ui.premium_store.ad_free_unlock_yearly",
    "Yearly for {price}",
    { price: yearlyPriceLabel },
  );

  const bundleCards = useMemo<BundleCardData[]>(
    () => [
      {
        id: "fishermans_start",
        title: t("ui.premium_store.bundle_title_fishermans_start", "Fisherman's Start"),
        subtitle: t("ui.premium_store.bundle_subtitle_fishermans_start", "400 GD, 2 Pass Cards, x1 of every Booster."),
        imageSrc: "/assets/store/fishermans_start.png",
        priceLabel: getRevenueCatPriceLabel(priceCatalog, "fishermans_start", "$2.99"),
        detailLines: [
          t("ui.premium_store.bundle_line_fishermans_start_gold", "400 Gold Doubloons"),
          t("ui.premium_store.bundle_line_fishermans_start_pass", "2 Pass Cards"),
          t("ui.premium_store.bundle_line_fishermans_start_boosters", "1 of every Booster"),
        ],
        contents: [
          { imageSrc: "/assets/environment/gold_doubloon.png", count: "x400" },
          { imageSrc: "/assets/pass_card.webp", count: "x2" },
          { imageSrc: "/assets/boosters/harpoon.png", count: "x1" },
          { imageSrc: "/assets/boosters/net.png", count: "x1" },
          { imageSrc: "/assets/boosters/tnt.png", count: "x1" },
          { imageSrc: "/assets/boosters/the_anchor.png", count: "x1" },
        ],
      },
      {
        id: "sailors_voyage_pack",
        title: t("ui.premium_store.bundle_title_sailors_voyage_pack", "Sailor's Voyage Pack"),
        subtitle: t("ui.premium_store.bundle_subtitle_sailors_voyage_pack", "1,600 GD, 3 Pass Cards, x2 of every Booster."),
        imageSrc: "/assets/store/Sailors_Voyage_Pack.png",
        priceLabel: getRevenueCatPriceLabel(priceCatalog, "sailors_voyage_pack", "$9.99"),
        badge: t("common.most_popular", "MOST POPULAR"),
        badgeTone: "blue",
        detailLines: [
          t("ui.premium_store.bundle_line_sailors_voyage_pack_gold", "1,600 Gold Doubloons"),
          t("ui.premium_store.bundle_line_sailors_voyage_pack_pass", "3 Pass Cards"),
          t("ui.premium_store.bundle_line_sailors_voyage_pack_boosters", "2 of every Booster"),
        ],
        contents: [
          { imageSrc: "/assets/environment/gold_doubloon.png", count: "x1600" },
          { imageSrc: "/assets/pass_card.webp", count: "x3" },
          { imageSrc: "/assets/boosters/harpoon.png", count: "x2" },
          { imageSrc: "/assets/boosters/net.png", count: "x2" },
          { imageSrc: "/assets/boosters/tnt.png", count: "x2" },
          { imageSrc: "/assets/boosters/the_anchor.png", count: "x2" },
        ],
      },
      {
        id: "captains_fleet_chest",
        title: t("ui.premium_store.bundle_title_captains_fleet_chest", "Captain's Fleet Chest"),
        subtitle: t("ui.premium_store.bundle_subtitle_captains_fleet_chest", "3,500 GD, 6 Pass Cards, x4 of every Booster."),
        imageSrc: "/assets/store/captains_fleet_chest.png",
        priceLabel: getRevenueCatPriceLabel(priceCatalog, "captains_fleet_chest", "$19.99"),
        detailLines: [
          t("ui.premium_store.bundle_line_captains_fleet_chest_gold", "3,500 Gold Doubloons"),
          t("ui.premium_store.bundle_line_captains_fleet_chest_pass", "6 Pass Cards"),
          t("ui.premium_store.bundle_line_captains_fleet_chest_boosters", "4 of every Booster"),
        ],
        contents: [
          { imageSrc: "/assets/environment/gold_doubloon.png", count: "x3500" },
          { imageSrc: "/assets/pass_card.webp", count: "x6" },
          { imageSrc: "/assets/boosters/harpoon.png", count: "x4" },
          { imageSrc: "/assets/boosters/net.png", count: "x4" },
          { imageSrc: "/assets/boosters/tnt.png", count: "x4" },
          { imageSrc: "/assets/boosters/the_anchor.png", count: "x4" },
        ],
      },
      {
        id: "admirals_legend_bundle",
        title: t("ui.premium_store.bundle_title_admirals_legend_bundle", "Admiral's Legend Bundle"),
        subtitle: t("ui.premium_store.bundle_subtitle_admirals_legend_bundle", "8,500 GD, 12 Pass Cards, x8 all Boosters, and The Trawler."),
        imageSrc: "/assets/store/Admirals_Legend_Bundle.png",
        priceLabel: getRevenueCatPriceLabel(priceCatalog, "admirals_legend_bundle", "$49.99"),
        badge: t("common.best_value", "BEST VALUE"),
        badgeTone: "orange",
        detailLines: [
          t("ui.premium_store.bundle_line_admirals_legend_bundle_gold", "8,500 Gold Doubloons"),
          t("ui.premium_store.bundle_line_admirals_legend_bundle_pass", "12 Pass Cards"),
          t("ui.premium_store.bundle_line_admirals_legend_bundle_boosters", "8 of every Booster"),
          t("ui.premium_store.bundle_line_admirals_legend_bundle_boat", "Instant unlock: The Trawler"),
        ],
        contents: [
          { imageSrc: "/assets/environment/gold_doubloon.png", count: "x8500" },
          { imageSrc: "/assets/pass_card.webp", count: "x12" },
          { imageSrc: "/assets/boosters/harpoon.png", count: "x8" },
          { imageSrc: "/assets/boosters/net.png", count: "x8" },
          { imageSrc: "/assets/boosters/tnt.png", count: "x8" },
          { imageSrc: "/assets/boosters/the_anchor.png", count: "x8" },
          { imageSrc: "/assets/fisherman_and_boat/the_trawler.png", count: "x1" },
        ],
      },
    ],
    [priceCatalog]
  );

  const runPurchase = async (action: () => MaybeAsyncPurchaseResult) => {
    if (isProcessingPurchase) return;
    setIsProcessingPurchase(true);
    try {
      const result = await action();
      if (result) {
        setFeedback(result);
      }
    } finally {
      setIsProcessingPurchase(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @keyframes premiumStoreSlideIn {
          0% { opacity: 0; transform: translateY(48px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes premiumGlowPulse {
          0%, 100% { box-shadow: 0 0 0 rgba(255, 215, 0, 0.0), 0 8px 18px rgba(255, 215, 0, 0.0); }
          50% { box-shadow: 0 0 0 1px rgba(255, 215, 0, 0.18), 0 8px 18px rgba(255, 215, 0, 0.18); }
        }
        .premium-store-modal { animation: premiumStoreSlideIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .premium-pill [data-state="active"] { animation: premiumGlowPulse 2.4s ease-in-out infinite; }
      `}</style>

      <div
        className="fixed inset-0 z-[400] flex items-center justify-center"
        style={{
          background: "rgba(15, 23, 42, 0.84)",
          backdropFilter: "blur(8px)",
          paddingTop: `calc(${safeTop} + 20px)`,
          paddingRight: `calc(${safeRight} + 12px)`,
          paddingBottom: `calc(${safeBottom} + 20px)`,
          paddingLeft: `calc(${safeLeft} + 12px)`,
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          className="premium-store-modal relative w-full max-w-[460px] overflow-hidden rounded-[30px]"
          style={{
            background: "linear-gradient(180deg, #0F172A 0%, #13233e 52%, #0F172A 100%)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 32px 100px rgba(0,0,0,0.42)",
            width: `min(460px, calc(100vw - ${modalHorizontalInset}))`,
            maxHeight: `calc(100dvh - ${modalVerticalInset})`,
          }}
        >
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg, transparent, rgba(255,215,0,0.65), transparent)" }} />
          <div style={{ position: "absolute", top: "-40px", right: "-30px", width: "180px", height: "180px", background: "radial-gradient(circle, rgba(255,215,0,0.14) 0%, transparent 68%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: "-60px", left: "-50px", width: "220px", height: "220px", background: "radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />

          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              zIndex: 10,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "50%",
              padding: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X style={{ width: "18px", height: "18px", color: "rgba(255,255,255,0.76)" }} />
          </button>

          <div
            style={{
              overflowY: "auto",
              overscrollBehavior: "contain",
              WebkitOverflowScrolling: "touch",
              maxHeight: `calc(100dvh - ${modalVerticalInset})`,
              paddingTop: `calc(${safeTop} + 12px)`,
              paddingRight: "14px",
              paddingLeft: "14px",
              paddingBottom: `calc(${safeBottom} + 36px)`,
            }}
          >
            <div style={{ marginBottom: "14px", paddingTop: "2px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", paddingRight: "44px" }}>
                <CompactWalletStat
                  imageSrc="/assets/environment/gold_doubloon.png"
                  value={balances.doubloons.toLocaleString()}
                />
                <CompactWalletStat
                  imageSrc="/assets/pass_card.webp"
                  value={balances.passCards.toLocaleString()}
                />
              </div>

              <div style={{ textAlign: "center" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "8px" }}>
                <div
                  style={{
                    width: "38px",
                    height: "38px",
                    borderRadius: "14px",
                    background: "linear-gradient(135deg, rgba(255,215,0,0.18), rgba(255,165,0,0.1))",
                    border: "1px solid rgba(255,215,0,0.18)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ShoppingCart style={{ width: "22px", height: "22px", color: "#FFD700" }} />
                </div>
                <h2 style={{ fontSize: "22px", fontWeight: 900, color: "#f8fafc", letterSpacing: "-0.03em", margin: 0 }}>
                  {t("ui.premium_store.title", "Premium Store")}
                </h2>
              </div>

                <button
                  onClick={() => setShowAdFreeInfo(true)}
                  style={{
                    margin: "0 auto",
                    marginTop: "2px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "12px",
                    minWidth: "186px",
                    padding: "8px 14px",
                    borderRadius: "18px",
                    background: "linear-gradient(135deg, rgba(250,204,21,0.14), rgba(245,158,11,0.08))",
                    border: "1px solid rgba(250,204,21,0.22)",
                    boxShadow: "0 12px 28px rgba(0,0,0,0.18)",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src="/assets/store/ad_free.png"
                    alt="Ad Free"
                    style={{
                      width: "34px",
                      height: "34px",
                      objectFit: "contain",
                      filter: "drop-shadow(0 8px 14px rgba(250,204,21,0.18))",
                    }}
                  />
                  <div style={{ color: "#fff7d1", fontSize: "18px", fontWeight: 900, lineHeight: 1 }}>
                    {premiumActive ? t("ui.premium_store.ad_free_active_label", "ACTIVE") : monthlyPriceLabel}
                  </div>
                </button>
              </div>
            </div>

            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value as PremiumStoreTab);
                setFeedback(null);
              }}
            >
              <TabsList
                className="premium-pill grid h-auto grid-cols-4 gap-2 rounded-[999px] p-1.5"
                style={{
                  width: "100%",
                  background: "rgba(15,23,42,0.75)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  marginBottom: "12px",
                }}
              >
                <TabsTrigger value="bundles" className="rounded-[999px] px-2 py-2 text-[10px] font-black tracking-[0.14em] text-slate-200 data-[state=active]:bg-[linear-gradient(135deg,#FFD700,#F59E0B)] data-[state=active]:text-slate-950">
                  {t("ui.premium_store.tab_bundles", "BUNDLES")}
                </TabsTrigger>
                <TabsTrigger value="gold" className="rounded-[999px] px-2 py-2 text-[10px] font-black tracking-[0.14em] text-slate-200 data-[state=active]:bg-[linear-gradient(135deg,#FFD700,#F59E0B)] data-[state=active]:text-slate-950">
                  {t("ui.premium_store.tab_gold", "GOLD")}
                </TabsTrigger>
                <TabsTrigger value="pass_cards" className="rounded-[999px] px-2 py-2 text-[10px] font-black tracking-[0.14em] text-slate-200 data-[state=active]:bg-[linear-gradient(135deg,#22d3ee,#0ea5e9)] data-[state=active]:text-white">
                  {t("ui.premium_store.tab_pass_cards", "PASSES")}
                </TabsTrigger>
                <TabsTrigger value="boosters" className="rounded-[999px] px-2 py-2 text-[10px] font-black tracking-[0.14em] text-slate-200 data-[state=active]:bg-[linear-gradient(135deg,#FF8C00,#FF6000)] data-[state=active]:text-white">
                  {t("ui.premium_store.tab_boosters", "BOOSTERS")}
                </TabsTrigger>
              </TabsList>

              {feedback ? (
                <div style={{ marginBottom: "12px", padding: "12px", borderRadius: "16px", ...toneStyles[feedback.tone ?? "success"] }}>
                  <div style={{ fontSize: "10px", fontWeight: 900, letterSpacing: "0.16em", textTransform: "uppercase" }}>{feedback.title}</div>
                  <div style={{ fontSize: "12px", fontWeight: 800, marginTop: "4px", lineHeight: 1.35 }}>{feedback.message}</div>
                </div>
              ) : null}

              <TabsContent value="bundles" className="mt-0">
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {bundleCards.map((bundle) => (
                    <HeroBundleCard
                      key={bundle.id}
                      bundle={bundle}
                      onClick={() => setSelectedBundle(bundle)}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="gold" className="mt-0">
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <StandardOfferButton
                    title={t("ui.premium_store.gold_pack_castaway_title", "Castaway's Pouch")}
                    subtitle={t("ui.premium_store.gold_pack_castaway_subtitle", "Starter doubloon stash.")}
                    amountLabel="280"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_280", "$0.99")}
                    imageSrc="/assets/environment/gold_doubloon.png"
                    onClick={() => void runPurchase(() => onGoldPurchase(280, getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_280", "$0.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.gold_pack_sailor_title", "Sailor's Sack")}
                    subtitle={t("ui.premium_store.gold_pack_sailor_subtitle", "Balanced stash with a small bonus.")}
                    amountLabel="1,600"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_1.6k", "$4.99")}
                    imageSrc="/assets/environment/gold_doubloon.png"
                    onClick={() => void runPurchase(() => onGoldPurchase(1600, getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_1.6k", "$4.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.gold_pack_captain_title", "Captain's Chest")}
                    subtitle={t("ui.premium_store.gold_pack_captain_subtitle", "Best midpoint refill for active players.")}
                    amountLabel="3,500"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_3.5k", "$9.99")}
                    imageSrc="/assets/environment/gold_doubloon.png"
                    badge={t("common.most_popular", "MOST POPULAR")}
                    onClick={() => void runPurchase(() => onGoldPurchase(3500, getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_3.5k", "$9.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.gold_pack_admiral_title", "Admiral's Hoard")}
                    subtitle={t("ui.premium_store.gold_pack_admiral_subtitle", "Heavy reserve for serious garage progress.")}
                    amountLabel="8,500"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_8.5k", "$19.99")}
                    imageSrc="/assets/environment/gold_doubloon.png"
                    onClick={() => void runPurchase(() => onGoldPurchase(8500, getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_8.5k", "$19.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.gold_pack_poseidon_title", "Poseidon's Vault")}
                    subtitle={t("ui.premium_store.gold_pack_poseidon_subtitle", "Large doubloon vault with stronger value.")}
                    amountLabel="22,000"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_22k", "$49.99")}
                    imageSrc="/assets/environment/gold_doubloon.png"
                    accent="orange"
                    badge={t("common.best_value", "BEST VALUE")}
                    onClick={() => void runPurchase(() => onGoldPurchase(22000, getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_22k", "$49.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.gold_pack_legend_title", "Legend's Treasury")}
                    subtitle={t("ui.premium_store.gold_pack_legend_subtitle", "Maximum long-term doubloon value.")}
                    amountLabel="50,000"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_50k", "$99.99")}
                    imageSrc="/assets/environment/gold_doubloon.png"
                    onClick={() => void runPurchase(() => onGoldPurchase(50000, getRevenueCatPriceLabel(priceCatalog, "gold_doubloon_50k", "$99.99")))}
                  />
                </div>
              </TabsContent>

              <TabsContent value="pass_cards" className="mt-0">
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <StandardOfferButton
                    title={t("ui.premium_store.pass_pack_sailor_title", "Sailor's Pass")}
                    subtitle={t("ui.premium_store.pass_pack_sailor_subtitle", "One emergency continue.")}
                    amountLabel="x1"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "sailors_pass", "$1.99")}
                    imageSrc="/assets/pass_card.webp"
                    accent="blue"
                    onClick={() => void runPurchase(() => onPassCardPurchase(1, getRevenueCatPriceLabel(priceCatalog, "sailors_pass", "$1.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.pass_pack_voyager_title", "Voyager's Bundle")}
                    subtitle={t("ui.premium_store.pass_pack_voyager_subtitle", "Useful reserve for longer runs.")}
                    amountLabel="x5"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "voyagers_bundle", "$6.99")}
                    imageSrc="/assets/pass_card.webp"
                    accent="blue"
                    badge={t("common.most_popular", "MOST POPULAR")}
                    onClick={() => void runPurchase(() => onPassCardPurchase(5, getRevenueCatPriceLabel(priceCatalog, "voyagers_bundle", "$6.99")))}
                  />
                  <StandardOfferButton
                    title={t("ui.premium_store.pass_pack_captain_title", "Captain's Vault")}
                    subtitle={t("ui.premium_store.pass_pack_captain_subtitle", "Heavy stock for deep voyages.")}
                    amountLabel="x12"
                    priceLabel={getRevenueCatPriceLabel(priceCatalog, "captains_vault", "$12.99")}
                    imageSrc="/assets/pass_card.webp"
                    badge={t("common.best_value", "BEST VALUE")}
                    onClick={() => void runPurchase(() => onPassCardPurchase(12, getRevenueCatPriceLabel(priceCatalog, "captains_vault", "$12.99")))}
                  />
                </div>
              </TabsContent>

              <TabsContent value="boosters" className="mt-0">
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                    gap: "10px 6px",
                    padding: "8px 2px 2px",
                  }}
                >
                  {(Object.keys(BOOSTER_META) as BoosterType[]).map((boosterType) => {
                    const booster = BOOSTER_META[boosterType];

                    return (
                      <button
                        key={boosterType}
                        onClick={() => setSelectedBoosterType(boosterType)}
                        style={{
                          background: "transparent",
                          border: "none",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          padding: "6px 2px",
                          cursor: "pointer",
                          position: "relative",
                        }}
                      >
                        <div style={{ position: "relative", width: "72px", height: "72px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <img
                            src={booster.imageSrc}
                            alt={booster.label}
                            style={{
                              width: "82px",
                              height: "82px",
                              objectFit: "contain",
                              filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.28))",
                            }}
                          />
                          <div
                            style={{
                              position: "absolute",
                              right: "-1px",
                              bottom: "2px",
                              width: "24px",
                              height: "24px",
                              borderRadius: "999px",
                              background: "linear-gradient(135deg, #4ade80, #22c55e)",
                              color: "#03120a",
                              fontSize: "18px",
                              fontWeight: 900,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 0 0 2px rgba(15,23,42,0.85), 0 0 14px rgba(74,222,128,0.7), 0 0 24px rgba(34,197,94,0.45)",
                            }}
                          >
                            +
                          </div>
                        </div>
                        <div
                          style={{
                            marginTop: "2px",
                            color: "rgba(255,255,255,0.88)",
                            fontSize: "11px",
                            fontWeight: 800,
                            lineHeight: 1.15,
                            textAlign: "center",
                          }}
                        >
                          {booster.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </TabsContent>
            </Tabs>
          </div>

        </div>
      </div>

      {selectedBoosterType ? (
        <BoosterPurchaseModal
          isOpen={true}
          boosterType={selectedBoosterType}
          onClose={() => setSelectedBoosterType(null)}
          priceLabels={boosterPriceLabels}
          onPurchase={async (pkg: PurchasePackage) => {
            const result = await onBoosterPurchase({
              kind: pkg.type,
              boosterType: pkg.type === "single" ? selectedBoosterType : undefined,
              amount: pkg.amount,
              cost: pkg.cost,
              currency: pkg.currency ?? "usd",
              packLabel:
                pkg.type === "all"
                  ? pkg.amount >= 5
                    ? t("ui.boosters.mega_pack", "Mega Pack")
                    : t("ui.boosters.epic_pack", "Epic Pack")
                  : `${BOOSTER_META[selectedBoosterType].label} x${pkg.amount}`,
            });
            if (result) {
              setFeedback(result);
              return result.success;
            }
            return false;
          }}
        />
      ) : null}

      <AdFreeInfoModal
        isOpen={showAdFreeInfo}
        isOwned={premiumActive}
        onClose={() => setShowAdFreeInfo(false)}
        monthlyPriceLabel={monthlyPriceLabel}
        monthlyPlanLabel={monthlyPlanLabel}
        yearlyPlanLabel={yearlyPlanLabel}
        onPurchaseMonthly={async () => {
          const result = await onPremiumPurchase("monthly");
          if (result) {
            setFeedback(result);
          }
          setShowAdFreeInfo(false);
        }}
        onPurchaseYearly={async () => {
          const result = await onPremiumPurchase("yearly");
          if (result) {
            setFeedback(result);
          }
          setShowAdFreeInfo(false);
        }}
      />

      <BundleDetailModal
        bundle={selectedBundle}
        onClose={() => setSelectedBundle(null)}
        onPurchase={async (bundleId) => {
          const result = await onBundlePurchase(bundleId);
          if (result) {
            setFeedback(result);
          }
          setSelectedBundle(null);
        }}
      />
    </>
  );
}
