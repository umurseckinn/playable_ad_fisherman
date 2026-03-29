import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import {
  AdMob,
  AdmobConsentStatus,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
  type AdMobRewardItem,
  type AdOptions,
  type RewardAdOptions,
} from "@capacitor-community/admob";
import { isPremiumActive } from "@/game/storage";
import { toast } from "@/hooks/use-toast";
import { t } from "@/lib/i18n";
import {
  androidAdPrivacy,
  type AndroidAdPrivacyInfo,
} from "@/plugins/AndroidAdPrivacy";

const ANDROID_INTERSTITIAL_TEST_AD_UNIT_ID = "ca-app-pub-3940256099942544/1033173712";
const IOS_INTERSTITIAL_TEST_AD_UNIT_ID = "ca-app-pub-3940256099942544/4411468910";
const ANDROID_REWARDED_TEST_AD_UNIT_ID = "ca-app-pub-3940256099942544/5224354917";
const IOS_REWARDED_TEST_AD_UNIT_ID = "ca-app-pub-3940256099942544/1712485313";

export type InterstitialAdShowResult =
  | "shown"
  | "dismissed"
  | "unavailable"
  | "error";

export type RewardedAdShowResult =
  | "rewarded"
  | "dismissed"
  | "unavailable"
  | "error";

class AdMobService {
  private sdkInitialized = false;
  private sdkInitializationPromise: Promise<void> | null = null;
  private initialized = false;
  private initializationPromise: Promise<void> | null = null;
  private iosTrackingPromptPromise: Promise<void> | null = null;
  private iosTrackingPermissionRequested = false;
  private warnedAboutInterstitialTestFallback = false;
  private warnedAboutRewardedTestFallback = false;
  private warnedUserAboutInterstitialTestAd = false;
  private warnedUserAboutRewardedTestAd = false;
  private androidPrivacyOptionsRequired = false;

  private getPlatform() {
    return Capacitor.getPlatform();
  }

  private isSupportedNativePlatform() {
    const platform = this.getPlatform();
    return platform === "android" || platform === "ios";
  }

  private shouldSuppressInterstitialAds() {
    return isPremiumActive();
  }

  private getInterstitialAdUnitId() {
    if (!this.isSupportedNativePlatform()) {
      return null;
    }

    if (this.shouldSuppressInterstitialAds()) {
      return null;
    }

    const platform = this.getPlatform();
    const configuredUnitId =
      platform === "ios"
        ? import.meta.env.VITE_ADMOB_IOS_INTERSTITIAL
        : import.meta.env.VITE_ADMOB_ANDROID_INTERSTITIAL;

    if (typeof configuredUnitId === "string" && configuredUnitId.trim().length > 0) {
      return configuredUnitId.trim();
    }

    if (!this.warnedAboutInterstitialTestFallback) {
      console.warn(
        `AdMob interstitial unit id is missing for ${platform}. Falling back to the platform test interstitial ad unit id.`,
      );
      this.warnedAboutInterstitialTestFallback = true;
    }

    return platform === "ios"
      ? IOS_INTERSTITIAL_TEST_AD_UNIT_ID
      : "ca-app-pub-4819475496948841/8858094108";
  }

  private getRewardedAdUnitId() {
    if (!this.isSupportedNativePlatform()) {
      return null;
    }

    const platform = this.getPlatform();
    const configuredUnitId =
      platform === "ios"
        ? import.meta.env.VITE_ADMOB_IOS_REWARDED
        : import.meta.env.VITE_ADMOB_ANDROID_REWARDED;

    if (typeof configuredUnitId === "string" && configuredUnitId.trim().length > 0) {
      return configuredUnitId.trim();
    }

    if (!this.warnedAboutRewardedTestFallback) {
      console.warn(
        `AdMob rewarded unit id is missing for ${platform}. Falling back to the platform test rewarded ad unit id.`,
      );
      this.warnedAboutRewardedTestFallback = true;
    }

    return platform === "ios"
      ? IOS_REWARDED_TEST_AD_UNIT_ID
      : "ca-app-pub-4819475496948841/7545012433";
  }

  public canShowInterstitialAds() {
    return this.isSupportedNativePlatform() && Boolean(this.getInterstitialAdUnitId());
  }

  public canShowRewardedAds() {
    return this.isSupportedNativePlatform() && Boolean(this.getRewardedAdUnitId());
  }

  private hasAnyAdsConfigured() {
    return this.canShowInterstitialAds() || this.canShowRewardedAds();
  }

  private isUsingInterstitialTestFallback() {
    if (!this.isSupportedNativePlatform() || this.shouldSuppressInterstitialAds()) {
      return false;
    }

    const configuredUnitId =
      this.getPlatform() === "ios"
        ? import.meta.env.VITE_ADMOB_IOS_INTERSTITIAL
        : import.meta.env.VITE_ADMOB_ANDROID_INTERSTITIAL;

    return !(typeof configuredUnitId === "string" && configuredUnitId.trim().length > 0);
  }

  private isUsingRewardedTestFallback() {
    if (!this.isSupportedNativePlatform()) {
      return false;
    }

    const configuredUnitId =
      this.getPlatform() === "ios"
        ? import.meta.env.VITE_ADMOB_IOS_REWARDED
        : import.meta.env.VITE_ADMOB_ANDROID_REWARDED;

    return !(typeof configuredUnitId === "string" && configuredUnitId.trim().length > 0);
  }

  private showFallbackTestAdWarning(adType: "interstitial" | "rewarded") {
    if (adType === "interstitial") {
      if (this.warnedUserAboutInterstitialTestAd) {
        return;
      }

      this.warnedUserAboutInterstitialTestAd = true;
      toast({
        title: t("ui.ad_test_fallback_title", "Test Ad Active"),
        description: t(
          "ui.ad_test_interstitial_fallback_desc",
          "A real interstitial ad unit ID was not found. This ad will open with Google's test ad ID.",
        ),
        variant: "destructive",
      });
      return;
    }

    if (this.warnedUserAboutRewardedTestAd) {
      return;
    }

    this.warnedUserAboutRewardedTestAd = true;
    toast({
      title: t("ui.ad_test_fallback_title", "Test Ad Active"),
      description: t(
        "ui.ad_test_rewarded_fallback_desc",
        "A real rewarded ad unit ID was not found. This ad will open with Google's test ad ID.",
      ),
      variant: "destructive",
    });
  }

  private async ensureSdkInitialized(): Promise<void> {
    if (!this.isSupportedNativePlatform()) {
      return;
    }

    if (this.sdkInitialized) {
      return;
    }

    if (this.sdkInitializationPromise) {
      return this.sdkInitializationPromise;
    }

    this.sdkInitializationPromise = AdMob.initialize({
      initializeForTesting: import.meta.env.DEV,
    })
      .then(() => {
        this.sdkInitialized = true;
      })
      .finally(() => {
        this.sdkInitializationPromise = null;
      });

    return this.sdkInitializationPromise;
  }

  public async initialize(): Promise<void> {
    if (!this.hasAnyAdsConfigured()) {
      return;
    }

    if (this.initialized) {
      return;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.initializeInternal()
      .then(() => {
        this.initialized = true;
      })
      .finally(() => {
        this.initializationPromise = null;
      });

    return this.initializationPromise;
  }

  private async initializeInternal() {
    if (this.getPlatform() === "ios") {
      await this.ensureSdkInitialized();
      await this.initializeIosPrivacyFlow();
      return;
    }

    await this.initializeConsentFlow();
    await this.ensureSdkInitialized();
  }

  private async initializeIosPrivacyFlow(): Promise<boolean> {
    try {
      const trackingInfo = await AdMob.trackingAuthorizationStatus();

      if (trackingInfo.status === "notDetermined") {
        await AdMob.requestTrackingAuthorization();
      }

      const authorizationStatus = await AdMob.trackingAuthorizationStatus();
      const consentInfo = await AdMob.requestConsentInfo();
      if (
        authorizationStatus.status === "authorized" &&
        consentInfo.isConsentFormAvailable &&
        consentInfo.status === AdmobConsentStatus.REQUIRED
      ) {
        await AdMob.showConsentForm();
      }

      return authorizationStatus.status !== "notDetermined";
    } catch (error) {
      console.warn("AdMob iOS privacy flow could not be completed.", error);
      return false;
    }
  }

  public async requestTrackingPermissionIfNeeded(): Promise<void> {
    if (this.getPlatform() !== "ios") {
      return;
    }

    if (!this.hasAnyAdsConfigured()) {
      return;
    }

    if (this.iosTrackingPermissionRequested) {
      return;
    }

    if (this.iosTrackingPromptPromise) {
      return this.iosTrackingPromptPromise;
    }

    this.iosTrackingPromptPromise = (async () => {
      await this.ensureSdkInitialized();
      this.iosTrackingPermissionRequested = await this.initializeIosPrivacyFlow();
    })().finally(() => {
      this.iosTrackingPromptPromise = null;
    });

    return this.iosTrackingPromptPromise;
  }

  public async preparePrivacyChoicesForOnboarding(): Promise<void> {
    if (!this.hasAnyAdsConfigured()) {
      return;
    }

    if (this.getPlatform() === "ios") {
      await this.requestTrackingPermissionIfNeeded();
      return;
    }

    if (this.getPlatform() === "android") {
      await this.initialize();
    }
  }

  public async refreshAndroidPrivacyOptionsRequirement(): Promise<boolean> {
    if (this.getPlatform() !== "android" || !this.hasAnyAdsConfigured()) {
      this.androidPrivacyOptionsRequired = false;
      return false;
    }

    try {
      const consentInfo = await androidAdPrivacy.requestConsentInfo();
      this.updateAndroidConsentState(consentInfo);
      return this.androidPrivacyOptionsRequired;
    } catch (error) {
      console.warn("Android ad privacy status refresh failed.", error);
      return this.androidPrivacyOptionsRequired;
    }
  }

  public async showAndroidPrivacyOptions(): Promise<boolean> {
    if (this.getPlatform() !== "android" || !this.hasAnyAdsConfigured()) {
      return false;
    }

    const isRequired = await this.refreshAndroidPrivacyOptionsRequirement();
    if (!isRequired) {
      return false;
    }

    try {
      const consentInfo = await androidAdPrivacy.showPrivacyOptionsForm();
      this.updateAndroidConsentState(consentInfo);
      return true;
    } catch (error) {
      console.warn("Android ad privacy options form could not be completed.", error);
      return false;
    }
  }

  private async initializeConsentFlow() {
    try {
      const consentInfo = await androidAdPrivacy.requestConsentInfo();
      this.updateAndroidConsentState(consentInfo);
      if (
        consentInfo.isConsentFormAvailable &&
        consentInfo.status === AdmobConsentStatus.REQUIRED
      ) {
        const updatedConsentInfo =
          await androidAdPrivacy.loadAndShowConsentFormIfRequired();
        this.updateAndroidConsentState(updatedConsentInfo);
      }
    } catch (error) {
      console.warn("AdMob consent flow could not be completed.", error);
    }
  }

  private updateAndroidConsentState(consentInfo: AndroidAdPrivacyInfo) {
    this.androidPrivacyOptionsRequired =
      consentInfo.isPrivacyOptionsRequired === true;
  }

  public async preloadInterstitialAd(): Promise<boolean> {
    const adId = this.getInterstitialAdUnitId();
    if (!this.canShowInterstitialAds() || !adId) {
      return false;
    }

    await this.initialize();

    try {
      await AdMob.prepareInterstitial({
        adId,
        isTesting: import.meta.env.DEV,
      });
      return true;
    } catch (error) {
      console.warn("Failed to preload interstitial AdMob ad.", error);
      return false;
    }
  }

  public async preloadRewardedAd(): Promise<boolean> {
    const adId = this.getRewardedAdUnitId();
    if (!this.canShowRewardedAds() || !adId) {
      return false;
    }

    await this.initialize();

    try {
      await AdMob.prepareRewardVideoAd({
        adId,
        isTesting: import.meta.env.DEV,
      });
      return true;
    } catch (error) {
      console.warn("Failed to preload rewarded AdMob ad.", error);
      return false;
    }
  }

  public async showInterstitialAd(): Promise<InterstitialAdShowResult> {
    const adId = this.getInterstitialAdUnitId();
    if (!this.canShowInterstitialAds() || !adId) {
      return "unavailable";
    }

    if (this.isUsingInterstitialTestFallback()) {
      this.showFallbackTestAdWarning("interstitial");
    }

    await this.initialize();
    console.debug("[AdMobService] native_screen_open_requested", { type: "interstitial" });

    const listenerHandles: PluginListenerHandle[] = [];
    let settled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let adWasShown = false;

    const cleanup = async () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      await Promise.all(
        listenerHandles.map((handle) =>
          handle.remove().catch(() => undefined),
        ),
      );
    };

    return new Promise<InterstitialAdShowResult>(async (resolve) => {
      const settle = async (result: InterstitialAdShowResult) => {
        if (settled) {
          return;
        }
        settled = true;
        console.debug("[AdMobService] native_screen_closed", { type: "interstitial", result });
        await cleanup();
        resolve(result);
        void this.preloadInterstitialAd();
      };

      try {
        listenerHandles.push(
          await AdMob.addListener(InterstitialAdPluginEvents.Showed, () => {
            adWasShown = true;
            console.debug("[AdMobService] native_screen_shown", { type: "interstitial" });
          }),
          await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
            void settle(adWasShown ? "shown" : "dismissed");
          }),
          await AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (error) => {
            console.error("Interstitial AdMob ad failed to load.", error);
            void settle("error");
          }),
          await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, (error) => {
            console.error("Interstitial AdMob ad failed to show.", error);
            void settle("error");
          }),
        );

        timeoutId = setTimeout(() => {
          void settle(adWasShown ? "shown" : "error");
        }, 45000);

        const options: AdOptions = {
          adId,
          isTesting: import.meta.env.DEV,
        };

        await AdMob.prepareInterstitial(options);
        await AdMob.showInterstitial();
      } catch (error) {
        console.error("Interstitial AdMob flow crashed.", error);
        await settle("error");
      }
    });
  }

  public async showRewardedAd(): Promise<RewardedAdShowResult> {
    const adId = this.getRewardedAdUnitId();
    if (!this.canShowRewardedAds() || !adId) {
      return "unavailable";
    }

    if (this.isUsingRewardedTestFallback()) {
      this.showFallbackTestAdWarning("rewarded");
    }

    await this.initialize();
    console.debug("[AdMobService] native_screen_open_requested", { type: "rewarded" });

    const listenerHandles: PluginListenerHandle[] = [];
    let rewardEarned = false;
    let settled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const cleanup = async () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      await Promise.all(
        listenerHandles.map((handle) =>
          handle.remove().catch(() => undefined),
        ),
      );
    };

    return new Promise<RewardedAdShowResult>(async (resolve) => {
      const settle = async (result: RewardedAdShowResult) => {
        if (settled) {
          return;
        }
        settled = true;
        console.debug("[AdMobService] native_screen_closed", { type: "rewarded", result });
        await cleanup();
        resolve(result);
        void this.preloadRewardedAd();
      };

      try {
        listenerHandles.push(
          await AdMob.addListener(
            RewardAdPluginEvents.Rewarded,
            (_rewardItem: AdMobRewardItem) => {
              rewardEarned = true;
              console.debug("[AdMobService] native_screen_rewarded", { type: "rewarded" });
            },
          ),
          await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
            void settle(rewardEarned ? "rewarded" : "dismissed");
          }),
          await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (error) => {
            console.error("Rewarded AdMob ad failed to load.", error);
            void settle("error");
          }),
          await AdMob.addListener(RewardAdPluginEvents.FailedToShow, (error) => {
            console.error("Rewarded AdMob ad failed to show.", error);
            void settle("error");
          }),
        );

        timeoutId = setTimeout(() => {
          void settle(rewardEarned ? "rewarded" : "error");
        }, 60000);

        const options: RewardAdOptions = {
          adId,
          isTesting: import.meta.env.DEV,
        };

        await AdMob.prepareRewardVideoAd(options);
        await AdMob.showRewardVideoAd()
          .then(() => {
            rewardEarned = true;
          })
          .catch((error) => {
            console.warn("Rewarded AdMob ad was interrupted before reward.", error);
          });
      } catch (error) {
        console.error("Rewarded AdMob flow crashed.", error);
        await settle("error");
      }
    });
  }
}

export const adMobService = new AdMobService();
