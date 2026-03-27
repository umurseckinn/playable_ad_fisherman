import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import type { RevenueCatOfferingId } from "@/services/RevenueCatCatalog";
import { revenueCatService } from "@/services/RevenueCatService";

export interface RevenueCatLocalizedPrice {
  price: number | null;
  priceLabel: string;
  currencyCode: string | null;
}

export type RevenueCatPriceCatalog = Partial<
  Record<RevenueCatOfferingId, RevenueCatLocalizedPrice>
>;

let priceCatalogCache: RevenueCatPriceCatalog | null = null;
let priceCatalogPromise: Promise<RevenueCatPriceCatalog> | null = null;

function isNativeRevenueCatPlatform() {
  const platform = Capacitor.getPlatform();
  return platform === "ios" || platform === "android";
}

async function loadRevenueCatPriceCatalog(): Promise<RevenueCatPriceCatalog> {
  if (priceCatalogCache) {
    return priceCatalogCache;
  }

  if (priceCatalogPromise) {
    return priceCatalogPromise;
  }

  if (!isNativeRevenueCatPlatform()) {
    return {};
  }

  if (!revenueCatService.hasConfiguredApiKeyForCurrentPlatform()) {
    return {};
  }

  priceCatalogPromise = (async () => {
    await revenueCatService.initialize();
    const { offerings } = await revenueCatService.fetchOfferings();
    const nextCatalog: RevenueCatPriceCatalog = {};

    for (const [offeringId, offering] of Object.entries(offerings.all)) {
      const pkg = offering?.availablePackages[0];
      const product = pkg?.product;

      if (!product?.priceString) {
        continue;
      }

      nextCatalog[offeringId as RevenueCatOfferingId] = {
        price: typeof product.price === "number" ? product.price : null,
        priceLabel: product.priceString,
        currencyCode: product.currencyCode ?? null,
      };
    }

    priceCatalogCache = nextCatalog;
    return nextCatalog;
  })().finally(() => {
    priceCatalogPromise = null;
  });

  return priceCatalogPromise;
}

export function useRevenueCatPriceCatalog(): RevenueCatPriceCatalog {
  const [priceCatalog, setPriceCatalog] = useState<RevenueCatPriceCatalog>(
    () => priceCatalogCache ?? {},
  );

  useEffect(() => {
    if (!isNativeRevenueCatPlatform()) {
      return;
    }

    if (!revenueCatService.hasConfiguredApiKeyForCurrentPlatform()) {
      return;
    }

    let isCancelled = false;

    void loadRevenueCatPriceCatalog()
      .then((nextCatalog) => {
        if (!isCancelled) {
          setPriceCatalog(nextCatalog);
        }
      })
      .catch((error) => {
        console.warn("RevenueCat price catalog sync failed", error);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return priceCatalog;
}

export function getRevenueCatPriceLabel(
  priceCatalog: RevenueCatPriceCatalog,
  offeringId: RevenueCatOfferingId,
  fallbackLabel: string,
): string {
  return priceCatalog[offeringId]?.priceLabel ?? fallbackLabel;
}
