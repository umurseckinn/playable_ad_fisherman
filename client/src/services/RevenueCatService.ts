import { Capacitor } from "@capacitor/core";
import {
  LOG_LEVEL,
  PURCHASES_ERROR_CODE,
  Purchases,
  type CustomerInfo,
  type MakePurchaseResult,
  type PurchasesConfiguration,
  type PurchasesEntitlementInfo,
  type PurchasesError,
  type PurchasesOffering,
  type PurchasesOfferings,
  type PurchasesPackage,
  type PurchasesStoreTransaction,
} from "@revenuecat/purchases-capacitor";

const REVENUECAT_APPLE_API_KEY = import.meta.env.VITE_REVENUECAT_IOS_API_KEY || "appl_HSrzwHMhlIgcYZIEtkINsrCehxB";
const REVENUECAT_ANDROID_API_KEY = import.meta.env.VITE_REVENUECAT_ANDROID_API_KEY || "goog_mjqNmvtEwHDcDfHzdAOZShGfdWU";
const DEFAULT_ENTITLEMENT_ID = "ad_free";

export interface RevenueCatServiceConfig {
  apiKey?: string;
  entitlementId?: string;
  appUserID?: string | null;
  observerMode?: boolean;
  shouldShowInAppMessagesAutomatically?: boolean;
  logLevel?: LOG_LEVEL;
}

export interface RevenueCatInitializationResult {
  configured: boolean;
  platform: string;
}

export interface RevenueCatOfferingsResult {
  offerings: PurchasesOfferings;
  currentOffering: PurchasesOffering | null;
  availablePackages: PurchasesPackage[];
}

export interface RevenueCatPurchaseSuccess {
  cancelled: false;
  customerInfo: CustomerInfo;
  productIdentifier: string;
  transaction: PurchasesStoreTransaction;
}

export interface RevenueCatPurchaseCancelled {
  cancelled: true;
  customerInfo: null;
  productIdentifier: null;
}

export type RevenueCatPurchaseResult =
  | RevenueCatPurchaseSuccess
  | RevenueCatPurchaseCancelled;

export interface RevenueCatEntitlementStatusResult {
  isActive: boolean;
  customerInfo: CustomerInfo;
  entitlement: PurchasesEntitlementInfo | null;
}

export interface RevenueCatAnyEntitlementStatusResult {
  isActive: boolean;
  customerInfo: CustomerInfo;
  entitlementId: string | null;
  entitlement: PurchasesEntitlementInfo | null;
}

export interface RevenueCatRestoreResult {
  customerInfo: CustomerInfo;
}

function isPurchasesError(error: unknown): error is PurchasesError {
  return typeof error === "object" && error !== null && "code" in error;
}

export class RevenueCatService {
  private static instance: RevenueCatService | null = null;

  private configured = false;
  private configurePromise: Promise<RevenueCatInitializationResult> | null = null;
  private entitlementId = DEFAULT_ENTITLEMENT_ID;
  private warnedAboutMissingApiKey = false;

  public static getInstance(): RevenueCatService {
    if (!RevenueCatService.instance) {
      RevenueCatService.instance = new RevenueCatService();
    }
    return RevenueCatService.instance;
  }

  private constructor() {}

  private getConfiguredApiKey(
    platform: string,
    overrideApiKey?: string,
  ): string | null {
    const candidate =
      typeof overrideApiKey === "string"
        ? overrideApiKey
        : platform === "ios"
          ? REVENUECAT_APPLE_API_KEY
          : platform === "android"
            ? REVENUECAT_ANDROID_API_KEY
            : "";

    const normalized = typeof candidate === "string" ? candidate.trim() : "";
    return normalized.length > 0 ? normalized : null;
  }

  private warnMissingApiKey(platform: string) {
    if (this.warnedAboutMissingApiKey) {
      return;
    }

    this.warnedAboutMissingApiKey = true;
    console.warn(
      `RevenueCat is disabled on ${platform} because no API key was provided for this build.`,
    );
  }

  public hasConfiguredApiKeyForCurrentPlatform(
    config: RevenueCatServiceConfig = {},
  ): boolean {
    const platform = Capacitor.getPlatform();
    return Boolean(this.getConfiguredApiKey(platform, config.apiKey));
  }

  public async initialize(
    config: RevenueCatServiceConfig = {},
  ): Promise<RevenueCatInitializationResult> {
    const platform = Capacitor.getPlatform();

    if (platform !== "ios" && platform !== "android") {
      throw new Error(
        `RevenueCatService can only be initialized on native platforms. Current platform: ${platform}`,
      );
    }

    const apiKey = this.getConfiguredApiKey(platform, config.apiKey);

    if (!apiKey) {
      this.warnMissingApiKey(platform);
      return {
        configured: false,
        platform,
      };
    }

    if (this.configured) {
      return {
        configured: true,
        platform,
      };
    }

    if (this.configurePromise) {
      return this.configurePromise;
    }

    this.configurePromise = this.configureInternal({
      ...config,
      apiKey,
    });

    try {
      const result = await this.configurePromise;
      this.configured = result.configured;
      return result;
    } catch (error) {
      this.configurePromise = null;
      throw error;
    }
  }

  public async fetchOfferings(): Promise<RevenueCatOfferingsResult> {
    await this.ensureInitialized();

    const offerings = await Purchases.getOfferings();
    const currentOffering = offerings.current ?? null;

    return {
      offerings,
      currentOffering,
      availablePackages: currentOffering?.availablePackages ?? [],
    };
  }

  public async fetchOfferingById(
    offeringId: string,
  ): Promise<PurchasesOffering | null> {
    const { offerings } = await this.fetchOfferings();
    return offerings.all[offeringId] ?? null;
  }

  public async fetchPackageByOfferingId(
    offeringId: string,
  ): Promise<PurchasesPackage> {
    const offering = await this.fetchOfferingById(offeringId);

    if (!offering) {
      throw new Error(`RevenueCat offering not found: ${offeringId}`);
    }

    const pkg = offering.availablePackages[0];
    if (!pkg) {
      throw new Error(`RevenueCat offering has no available package: ${offeringId}`);
    }

    return pkg;
  }

  public async purchasePackage(
    packageToBuy: PurchasesPackage,
  ): Promise<RevenueCatPurchaseResult> {
    await this.ensureInitialized();
    console.debug("[RevenueCatService] native_screen_open_requested", {
      productIdentifier: packageToBuy.product.identifier,
      offeringIdentifier: packageToBuy.offeringIdentifier,
      packageType: packageToBuy.packageType,
    });

    try {
      const result: MakePurchaseResult = await Purchases.purchasePackage({
        aPackage: packageToBuy,
      });
      console.debug("[RevenueCatService] native_screen_closed", {
        productIdentifier: result.productIdentifier,
        cancelled: false,
      });

      return {
        cancelled: false,
        customerInfo: result.customerInfo,
        productIdentifier: result.productIdentifier,
        transaction: result.transaction,
      };
    } catch (error) {
      if (
        isPurchasesError(error) &&
        (error.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR ||
          error.userCancelled === true)
      ) {
        console.debug("[RevenueCatService] native_screen_closed", {
          productIdentifier: packageToBuy.product.identifier,
          cancelled: true,
        });
        return {
          cancelled: true,
          customerInfo: null,
          productIdentifier: null,
        };
      }

      throw error;
    }
  }

  public async purchaseOffering(
    offeringId: string,
  ): Promise<RevenueCatPurchaseResult> {
    const pkg = await this.fetchPackageByOfferingId(offeringId);
    return this.purchasePackage(pkg);
  }

  public async restorePurchases(): Promise<RevenueCatRestoreResult> {
    await this.ensureInitialized();

    const result = await Purchases.restorePurchases();
    return {
      customerInfo: result.customerInfo,
    };
  }

  public async checkEntitlementStatus(
    entitlementId: string = this.entitlementId,
  ): Promise<RevenueCatEntitlementStatusResult> {
    await this.ensureInitialized();

    const { customerInfo } = await Purchases.getCustomerInfo();
    const entitlement = customerInfo.entitlements.active[entitlementId];

    return {
      isActive: Boolean(entitlement?.isActive),
      customerInfo,
      entitlement: entitlement ?? null,
    };
  }

  public async checkAnyEntitlementStatus(
    entitlementIds: string[],
  ): Promise<RevenueCatAnyEntitlementStatusResult> {
    await this.ensureInitialized();

    const { customerInfo } = await Purchases.getCustomerInfo();

    for (const entitlementId of entitlementIds) {
      const entitlement = customerInfo.entitlements.active[entitlementId];
      if (entitlement?.isActive) {
        return {
          isActive: true,
          customerInfo,
          entitlementId,
          entitlement,
        };
      }
    }

    return {
      isActive: false,
      customerInfo,
      entitlementId: null,
      entitlement: null,
    };
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.configured) {
      const result = await this.initialize();
      if (!result.configured) {
        throw new Error(
          `RevenueCat is unavailable on ${result.platform} because the API key is missing.`,
        );
      }
    }
  }

  private async configureInternal(
    config: RevenueCatServiceConfig,
  ): Promise<RevenueCatInitializationResult> {
    const platform = Capacitor.getPlatform();

    if (platform !== "ios" && platform !== "android") {
      throw new Error(
        `RevenueCatService can only be initialized on native platforms. Current platform: ${platform}`,
      );
    }

    this.entitlementId = config.entitlementId ?? DEFAULT_ENTITLEMENT_ID;

    const apiKey = this.getConfiguredApiKey(platform, config.apiKey);
    if (!apiKey) {
      return {
        configured: false,
        platform,
      };
    }

    const configuration: PurchasesConfiguration = {
      apiKey,
      appUserID: config.appUserID ?? null,
      observerMode: config.observerMode ?? false,
      shouldShowInAppMessagesAutomatically:
        config.shouldShowInAppMessagesAutomatically ?? true,
    };

    await Purchases.configure(configuration);
    await Purchases.setLogLevel({
      level: config.logLevel ?? LOG_LEVEL.INFO,
    });

    return {
      configured: true,
      platform,
    };
  }
}

export const revenueCatService = RevenueCatService.getInstance();
