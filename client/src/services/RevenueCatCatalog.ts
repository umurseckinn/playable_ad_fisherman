import type {
  CustomerInfo,
  PurchasesEntitlementInfo,
} from "@revenuecat/purchases-capacitor";
import type { BoosterType, PurchasePackage } from "@/components/BoosterPurchaseModal";
import type { PremiumBundleId } from "@/components/PremiumStoreModal";

export const REVENUECAT_PREMIUM_ENTITLEMENT_IDS = [
  "ad_free_monthly",
  "ad_free_yearly",
] as const;

export const REVENUECAT_PROCESSED_TRANSACTIONS_KEY =
  "fj_revenuecat_processed_transactions";

export type RevenueCatOfferingId =
  | "admirals_legend_bundle"
  | "booster_epic_pack"
  | "booster_mega_pack"
  | "captains_fleet_chest"
  | "captains_vault"
  | "fishermans_start"
  | "gold_doubloon_1.6k"
  | "gold_doubloon_22k"
  | "gold_doubloon_280"
  | "gold_doubloon_3.5k"
  | "gold_doubloon_50k"
  | "gold_doubloon_8.5k"
  | "sailors_pass"
  | "sailors_voyage_pack"
  | "single_anchor"
  | "single_harpoon"
  | "single_net"
  | "single_tnt"
  | "voyagers_bundle"
  | "ad_free_monthly"
  | "ad_free_yearly";

export function getRevenueCatGoldOfferingId(
  amount: number,
): RevenueCatOfferingId | null {
  switch (amount) {
    case 280:
      return "gold_doubloon_280";
    case 1600:
      return "gold_doubloon_1.6k";
    case 3500:
      return "gold_doubloon_3.5k";
    case 8500:
      return "gold_doubloon_8.5k";
    case 22000:
      return "gold_doubloon_22k";
    case 50000:
      return "gold_doubloon_50k";
    default:
      return null;
  }
}

export function getRevenueCatPassOfferingId(
  amount: number,
): RevenueCatOfferingId | null {
  switch (amount) {
    case 1:
      return "sailors_pass";
    case 5:
      return "voyagers_bundle";
    case 12:
      return "captains_vault";
    default:
      return null;
  }
}

export function getRevenueCatBundleOfferingId(
  bundleId: PremiumBundleId,
): RevenueCatOfferingId {
  return bundleId;
}

export function getRevenueCatPremiumOfferingId(
  plan: "monthly" | "yearly",
): RevenueCatOfferingId {
  return plan === "yearly" ? "ad_free_yearly" : "ad_free_monthly";
}

export function getRevenueCatSingleBoosterOfferingId(
  boosterType: BoosterType,
): RevenueCatOfferingId {
  switch (boosterType) {
    case "harpoon":
      return "single_harpoon";
    case "net":
      return "single_net";
    case "tnt":
      return "single_tnt";
    case "anchor":
      return "single_anchor";
    default:
      return "single_harpoon";
  }
}

export function getRevenueCatBoosterOfferingId(
  boosterType: BoosterType,
  pkg: PurchasePackage,
): RevenueCatOfferingId | null {
  if (pkg.type === "all") {
    return pkg.amount >= 5 ? "booster_mega_pack" : "booster_epic_pack";
  }

  switch (boosterType) {
    case "harpoon":
    case "net":
    case "tnt":
    case "anchor":
      return getRevenueCatSingleBoosterOfferingId(boosterType);
    default:
      return null;
  }
}

function readProcessedTransactions(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(REVENUECAT_PROCESSED_TRANSACTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeProcessedTransactions(transactionIds: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    REVENUECAT_PROCESSED_TRANSACTIONS_KEY,
    JSON.stringify(transactionIds),
  );
}

export function hasProcessedRevenueCatTransaction(
  transactionId: string,
): boolean {
  return readProcessedTransactions().includes(transactionId);
}

export function markRevenueCatTransactionProcessed(
  transactionId: string,
): void {
  if (!transactionId) return;
  const current = readProcessedTransactions();
  if (current.includes(transactionId)) return;
  writeProcessedTransactions([...current, transactionId]);
}

export function getActivePremiumEntitlement(
  customerInfo: CustomerInfo,
): PurchasesEntitlementInfo | null {
  for (const entitlementId of REVENUECAT_PREMIUM_ENTITLEMENT_IDS) {
    const entitlement = customerInfo.entitlements.active[entitlementId];
    if (entitlement?.isActive) {
      return entitlement;
    }
  }

  return null;
}
