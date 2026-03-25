import { Play, RotateCcw, X, Lock, Settings, Globe, Anchor, Music, Volume2, Trophy, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { InfoCard } from "../components/InfoCard";
import { FishClass } from "../game/types";
import { Link, useLocation } from "wouter";
import { BoosterPurchaseModal, BoosterType, PurchasePackage } from "../components/BoosterPurchaseModal";
import { PremiumStoreModal, type PremiumBoosterOffer, type PremiumBundleId, type PremiumStorePurchaseResult } from "../components/PremiumStoreModal";
import { resetProfile, getSelectedStartLevel, setSelectedStartLevel, getAdminMode, setAdminMode, getUserSelectedStartLevel, setUserSelectedStartLevel, getUserUnlockedLevel, isTutorialCompleted, getPassCards, addPassCards, getPermanentCoins, setPermanentCoins, buyVehicle, isVehicleOwned, isPremiumActive, setPremiumExpiryAt, getPersonalBest, hasAcceptedInitialLegalConsent, setAcceptedInitialLegalConsent } from "../game/storage";
import { VEHICLES } from "../game/vehicles";
import { preloadStageBackgrounds } from "../game/levelNames";
import { useTranslation, type Language } from "../lib/i18n";
import { AutoShrinkText } from "../components/ui/AutoShrinkText";
import { PassCardPurchaseModal } from "../components/PassCardPurchaseModal";
import { DailyRewardModal } from "../components/DailyRewardModal";
import { LegalConsentModal } from "../components/LegalConsentModal";
import { toast } from "../hooks/use-toast";
import { restartAppToFirstLaunch } from "../lib/appRestart";
import { getRevenueCatPriceLabel, useRevenueCatPriceCatalog } from "../hooks/useRevenueCatPriceCatalog";
import { AudioManager } from "../managers/AudioManager";
import { DailyRewardManager } from "../managers/DailyRewardManager";
import { revenueCatService } from "../services/RevenueCatService";
import { AchievementManager } from "../managers/AchievementManager";
import {
  REVENUECAT_PREMIUM_ENTITLEMENT_IDS,
  getActivePremiumEntitlement,
  getRevenueCatBoosterOfferingId,
  getRevenueCatBundleOfferingId,
  getRevenueCatGoldOfferingId,
  getRevenueCatPassOfferingId,
  getRevenueCatPremiumOfferingId,
  getRevenueCatSingleBoosterOfferingId,
  hasProcessedRevenueCatTransaction,
  markRevenueCatTransactionProcessed,
} from "../services/RevenueCatCatalog";
import { adMobService } from "../services/AdMobService";

const LANGUAGE_OPTIONS: { code: Language; flag: string; label: string }[] = [
  { code: "en", flag: "🇺🇸", label: "EN" },
  { code: "tr", flag: "🇹🇷", label: "TR" },
  { code: "es", flag: "🇪🇸", label: "ES" },
  { code: "zh", flag: "🇨🇳", label: "ZH" },
  { code: "de", flag: "🇩🇪", label: "DE" },
  { code: "fr", flag: "🇫🇷", label: "FR" },
  { code: "it", flag: "🇮🇹", label: "IT" },
  { code: "ru", flag: "🇷🇺", label: "RU" },
  { code: "ja", flag: "🇯🇵", label: "JA" },
  { code: "ko", flag: "🇰🇷", label: "KO" },
  { code: "pt-br", flag: "🇧🇷", label: "PT-BR" }
];

type GlobalBoostersState = {
  speed: boolean;
  value: boolean;
  lucky: boolean;
} & Record<BoosterType, number>;

function readGlobalBoosters(): GlobalBoostersState {
  const saved = localStorage.getItem('global_boosters');
  if (!saved) {
    return { speed: false, value: false, lucky: false, harpoon: 0, net: 0, tnt: 0, anchor: 0 };
  }

  const boosters = JSON.parse(saved);
  return {
    speed: Boolean(boosters.speed),
    value: Boolean(boosters.value),
    lucky: Boolean(boosters.lucky),
    harpoon: Math.max(0, Math.floor(boosters.harpoon || 0)),
    net: Math.max(0, Math.floor(boosters.net || 0)),
    tnt: Math.max(0, Math.floor(boosters.tnt || 0)),
    anchor: Math.max(0, Math.floor(boosters.anchor || 0)),
  };
}

export default function Home() {
  const [, setLocation] = useLocation();
  const dailyRewardManager = DailyRewardManager.getInstance();
  const [selectedEntity, setSelectedEntity] = useState<FishClass | null>(null);
  const [purchaseBoosterType, setPurchaseBoosterType] = useState<BoosterType | null>(null);
  const [showPassCardPurchase, setShowPassCardPurchase] = useState(false);
  const [showPremiumStore, setShowPremiumStore] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [dailyRewardClaimedToday, setDailyRewardClaimedToday] = useState(() => dailyRewardManager.isClaimedToday());
  const [passCardsCount, setPassCardsState] = useState(() => getPassCards());
  const [permanentDoubloons, setPermanentDoubloonsState] = useState(() => getPermanentCoins());
  const [premiumActive, setPremiumActiveState] = useState(() => isPremiumActive());
  const [globalBoosters, setGlobalBoosters] = useState<GlobalBoostersState>(() => readGlobalBoosters());
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(() => getAdminMode());
  const [adminSelectedStartLevel, setAdminSelectedStartLevelState] = useState(() => getSelectedStartLevel());
  const [userSelectedStartLevel, setUserSelectedStartLevelState] = useState(() => getUserSelectedStartLevel());
  const [userUnlockedLevel] = useState(() => getUserUnlockedLevel());
  const [showSettings, setShowSettings] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [isTrackingOnboarding, setIsTrackingOnboarding] = useState(() => !hasAcceptedInitialLegalConsent());
  const [showLegalConsentModal, setShowLegalConsentModal] = useState(false);
  const [initialPrivacyAccepted, setInitialPrivacyAccepted] = useState(false);
  const [initialTermsAccepted, setInitialTermsAccepted] = useState(false);
  const [initialLegalConsentAccepted, setInitialLegalConsentAcceptedState] = useState(() => hasAcceptedInitialLegalConsent());
  const initialAudio = AudioManager.getInstance().getVolumes();
  const [audioMuted, setAudioMuted] = useState(initialAudio.isMuted);
  const [musicVolumePercent, setMusicVolumePercent] = useState(Math.round(initialAudio.musicVolume * 100));
  const [sfxVolumePercent, setSfxVolumePercent] = useState(Math.round(initialAudio.sfxVolume * 100));
  const languageDropdownRef = useRef<HTMLDivElement | null>(null);
  const { t, currentLanguage, changeLanguage } = useTranslation();
  const tutorialDone = isTutorialCompleted();
  const effectiveUserStartLevel = Math.min(userSelectedStartLevel, userUnlockedLevel);
  const trawlerName = VEHICLES.find((vehicle) => vehicle.id === "t6")?.name ?? "The Trawler";
  const isNativePlatform = Capacitor.getPlatform() === "ios";
  const revenueCatPriceCatalog = useRevenueCatPriceCatalog();
  const passCardPriceLabels = {
    sailor: getRevenueCatPriceLabel(revenueCatPriceCatalog, "sailors_pass", "$1.99"),
    voyager: getRevenueCatPriceLabel(revenueCatPriceCatalog, "voyagers_bundle", "$6.99"),
    captain: getRevenueCatPriceLabel(revenueCatPriceCatalog, "captains_vault", "$12.99"),
  };
  const selectedBoosterSinglePriceLabel = getRevenueCatPriceLabel(
    revenueCatPriceCatalog,
    getRevenueCatSingleBoosterOfferingId(purchaseBoosterType ?? "harpoon"),
    "$0.99",
  );
  const boosterPriceLabels = {
    single: selectedBoosterSinglePriceLabel,
    epicPack: getRevenueCatPriceLabel(revenueCatPriceCatalog, "booster_epic_pack", "$3.99"),
    megaPack: getRevenueCatPriceLabel(revenueCatPriceCatalog, "booster_mega_pack", "$7.99"),
  };
  const hasCompletedInitialOnboarding = initialLegalConsentAccepted && !isTrackingOnboarding && !showLegalConsentModal;

  const syncEconomyState = useCallback(() => {
    setGlobalBoosters(readGlobalBoosters());
    setPassCardsState(getPassCards());
    setPermanentDoubloonsState(getPermanentCoins());
    setPremiumActiveState(isPremiumActive());
  }, []);

  const notifyEconomyChange = useCallback(() => {
    window.dispatchEvent(new Event("storage"));
    syncEconomyState();
  }, [syncEconomyState]);

  const writeGlobalBoosters = useCallback((next: GlobalBoostersState) => {
    localStorage.setItem("global_boosters", JSON.stringify(next));
    setGlobalBoosters(next);
    notifyEconomyChange();
    return next;
  }, [notifyEconomyChange]);

  const grantBoosters = useCallback((amount: number, boosterType?: BoosterType) => {
    const current = readGlobalBoosters();
    const next = { ...current };

    if (boosterType) {
      next[boosterType] = Math.max(0, Math.floor((next[boosterType] || 0) + amount));
    } else {
      next.harpoon = Math.max(0, Math.floor((next.harpoon || 0) + amount));
      next.net = Math.max(0, Math.floor((next.net || 0) + amount));
      next.tnt = Math.max(0, Math.floor((next.tnt || 0) + amount));
      next.anchor = Math.max(0, Math.floor((next.anchor || 0) + amount));
    }

    return writeGlobalBoosters(next);
  }, [writeGlobalBoosters]);

  const grantPermanentDoubloons = useCallback((amount: number) => {
    const next = getPermanentCoins() + Math.max(0, Math.floor(amount));
    setPermanentCoins(next);
    setPermanentDoubloonsState(next);
    notifyEconomyChange();
    return next;
  }, [notifyEconomyChange]);

  useEffect(() => {
    // Check for showPicker query param
    const params = new URLSearchParams(window.location.search);
    if (params.get('showPicker') === 'true') {
      setShowLevelPicker(true);
      window.history.replaceState({}, '', '/');
    }

    const handleStorage = () => {
      syncEconomyState();
      setDailyRewardClaimedToday(dailyRewardManager.isClaimedToday());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [dailyRewardManager, syncEconomyState]);

  useEffect(() => {
    preloadStageBackgrounds();
  }, []);

  useEffect(() => {
    const am = AchievementManager.getInstance();
    am.unlock('boat_t1');
    if (getPersonalBest() > 0) {
      am.unlock('personal_best');
    }

    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) {
      am.unlock('play_midnight');
    }

    const coins = getPermanentCoins();
    if (coins >= 1000) am.unlock('coins_1000');
    if (coins >= 10000) am.unlock('coins_10000');
  }, []);

  useEffect(() => {
    if (initialLegalConsentAccepted) {
      setIsTrackingOnboarding(false);
      setShowLegalConsentModal(false);
      return;
    }

    let cancelled = false;
    setIsTrackingOnboarding(true);
    setShowLegalConsentModal(false);

    void adMobService.requestTrackingPermissionIfNeeded()
      .catch((error) => {
        console.error("AdMob tracking permission prompt failed during onboarding.", error);
      })
      .finally(() => {
        if (cancelled) return;
        setIsTrackingOnboarding(false);
        setShowLegalConsentModal(true);
      });

    return () => {
      cancelled = true;
    };
  }, [initialLegalConsentAccepted]);

  useEffect(() => {
    if (!hasCompletedInitialOnboarding) {
      setShowWelcomeModal(false);
      return;
    }

    const stored = localStorage.getItem('selectedLanguage') ?? localStorage.getItem('language');
    const isValid = LANGUAGE_OPTIONS.some((l) => l.code === stored);
    setShowWelcomeModal(!isValid);
  }, [hasCompletedInitialOnboarding]);

  useEffect(() => {
    if (!hasCompletedInitialOnboarding || showWelcomeModal || dailyRewardClaimedToday || showDailyReward) return;
    if (dailyRewardManager.shouldShowModal()) {
      setShowDailyReward(true);
    }
  }, [currentLanguage, dailyRewardClaimedToday, dailyRewardManager, hasCompletedInitialOnboarding, showDailyReward, showWelcomeModal]);

  const syncPremiumFromRevenueCat = useCallback(async () => {
    if (!isNativePlatform) return;

    try {
      await revenueCatService.initialize();
      const status = await revenueCatService.checkAnyEntitlementStatus([
        ...REVENUECAT_PREMIUM_ENTITLEMENT_IDS,
      ]);
      const activeEntitlement = getActivePremiumEntitlement(status.customerInfo);

      if (activeEntitlement?.expirationDateMillis) {
        setPremiumExpiryAt(activeEntitlement.expirationDateMillis);
      } else {
        setPremiumExpiryAt(0);
      }

      setPremiumActiveState(Boolean(activeEntitlement?.isActive));
      notifyEconomyChange();
    } catch (error) {
      console.warn("RevenueCat premium sync failed", error);
    }
  }, [isNativePlatform, notifyEconomyChange]);

  useEffect(() => {
    void syncPremiumFromRevenueCat();
  }, [syncPremiumFromRevenueCat]);

  useEffect(() => {
    if (!showSettings) return;
    const volumes = AudioManager.getInstance().getVolumes();
    setAudioMuted(volumes.isMuted);
    setMusicVolumePercent(Math.round(volumes.musicVolume * 100));
    setSfxVolumePercent(Math.round(volumes.sfxVolume * 100));

    const onMouseDown = (event: MouseEvent) => {
      if (!languageDropdownRef.current) return;
      if (!languageDropdownRef.current.contains(event.target as Node)) {
        setLanguageDropdownOpen(false);
      }
    };

    window.addEventListener('mousedown', onMouseDown);
    return () => window.removeEventListener('mousedown', onMouseDown);
  }, [showSettings]);

  const selectedLanguageOption =
    LANGUAGE_OPTIONS.find((l) => l.code === currentLanguage) ?? LANGUAGE_OPTIONS[0];

  const openExternalDocument = useCallback((url: string) => {
    const popup = window.open(url, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.assign(url);
    }
  }, []);

  const selectLanguage = (lang: Language) => {
    localStorage.setItem('selectedLanguage', lang);
    setLanguageDropdownOpen(false);
    setShowWelcomeModal(false);
    changeLanguage(lang);
  };

  const handleInitialLegalContinue = useCallback(() => {
    setAcceptedInitialLegalConsent(true);
    setInitialLegalConsentAcceptedState(true);
    setShowLegalConsentModal(false);
  }, []);

  const showInsufficientDoubloonsToast = (cost: number, current: number) => {
    toast({
      title: t('ui.insufficient_balance', 'Insufficient Balance!'),
      description: t(
        'ui.need_doubloons_msg',
        'You need {cost} Gold Doubloons, but only have {current}.',
        { cost, current }
      ),
      variant: 'destructive',
    });
  };

  const handleBoosterPurchase = async (pkg: PurchasePackage): Promise<boolean> => {
    if (!purchaseBoosterType) return false;
    if (!isNativePlatform) return false;

    const offeringId = getRevenueCatBoosterOfferingId(purchaseBoosterType, pkg);
    if (!offeringId) return false;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return false;

      const transactionId = result.transaction.transactionIdentifier;
      if (!hasProcessedRevenueCatTransaction(transactionId)) {
        grantBoosters(pkg.amount, pkg.type === "single" ? purchaseBoosterType : undefined);
        markRevenueCatTransactionProcessed(transactionId);
      }
      return true;
    } catch (error) {
      console.error("Booster purchase failed", error);
      toast({
        title: t("ui.purchase_failed", "Purchase Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: "destructive",
      });
      return false;
    }
  };

  const handleCardClick = (type: FishClass) => {
    setSelectedEntity(type);
  };

  const handlePassCardPurchase = async (amount: number): Promise<boolean> => {
    if (!isNativePlatform) return false;
    const offeringId = getRevenueCatPassOfferingId(amount);
    if (!offeringId) return false;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return false;

      const transactionId = result.transaction.transactionIdentifier;
      if (!hasProcessedRevenueCatTransaction(transactionId)) {
        addPassCards(amount);
        setPassCardsState(getPassCards());
        markRevenueCatTransactionProcessed(transactionId);
      }
      notifyEconomyChange();
      return true;
    } catch (error) {
      console.error("Pass card purchase failed", error);
      toast({
        title: t("ui.purchase_failed", "Purchase Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: "destructive",
      });
      return false;
    }
  };

  const handleGoldPurchase = async (amount: number, priceLabel: string): Promise<PremiumStorePurchaseResult | null> => {
    if (!isNativePlatform) return null;
    const offeringId = getRevenueCatGoldOfferingId(amount);
    if (!offeringId) return null;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return null;

      const transactionId = result.transaction.transactionIdentifier;
      if (!hasProcessedRevenueCatTransaction(transactionId)) {
        grantPermanentDoubloons(amount);
        markRevenueCatTransactionProcessed(transactionId);
      }

      return {
        success: true,
        title: t("ui.premium_store.gold_added_title", "Gold Added"),
        message: t(
          "ui.premium_store.gold_added_msg",
          "{amount} Doubloons were added to your harbor wallet for {price}.",
          { amount: amount.toLocaleString(), price: priceLabel }
        ),
        tone: "success",
      };
    } catch (error) {
      console.error("Gold purchase failed", error);
      return {
        success: false,
        title: t("ui.purchase_failed", "Purchase Failed"),
        message: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        tone: "error",
      };
    }
  };

  const handlePremiumPassCardPurchase = async (amount: number, priceLabel: string): Promise<PremiumStorePurchaseResult | null> => {
    const purchased = await handlePassCardPurchase(amount);
    if (!purchased) return null;
    return {
      success: true,
      title: t("ui.premium_store.pass_added_title", "Pass Cards Delivered"),
      message: t(
        "ui.premium_store.pass_added_msg",
        "{amount} Pass Cards were added to your harbor wallet for {price}.",
        { amount: amount.toLocaleString(), price: priceLabel }
      ),
      tone: "success",
    };
  };

  const handlePremiumPurchase = async (plan: "monthly" | "yearly"): Promise<PremiumStorePurchaseResult | null> => {
    if (!isNativePlatform) return null;
    const offeringId = getRevenueCatPremiumOfferingId(plan);
    const localizedPriceLabel = getRevenueCatPriceLabel(
      revenueCatPriceCatalog,
      plan === "yearly" ? "ad_free_yearly" : "ad_free_monthly",
      plan === "yearly" ? "$34.99" : "$4.99",
    );
    const planLabel = t(
      plan === "yearly"
        ? "ui.premium_store.ad_free_unlock_yearly"
        : "ui.premium_store.ad_free_unlock_monthly",
      plan === "yearly" ? "Yearly for {price}" : "Monthly for {price}",
      { price: localizedPriceLabel },
    );

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return null;

      const activeEntitlement = getActivePremiumEntitlement(result.customerInfo);
      if (activeEntitlement?.expirationDateMillis) {
        setPremiumExpiryAt(activeEntitlement.expirationDateMillis);
      }
      setPremiumActiveState(Boolean(activeEntitlement?.isActive));
      notifyEconomyChange();

      return {
        success: true,
        title: t("ui.premium_store.ad_free_title", "Premium Activated"),
        message: t(
          "ui.premium_store.ad_free_msg",
          "Premium access is now active for {plan}. Premium rescue rights will refresh at the start of a new run.",
          { plan: planLabel }
        ),
        tone: "bonus",
      };
    } catch (error) {
      console.error("Premium purchase failed", error);
      return {
        success: false,
        title: t("ui.purchase_failed", "Purchase Failed"),
        message: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        tone: "error",
      };
    }
  };

  const handlePremiumBoosterPurchase = async (offer: PremiumBoosterOffer): Promise<PremiumStorePurchaseResult | null> => {
    if (!isNativePlatform) return null;
    const boosterType = offer.boosterType ?? "harpoon";
    const offeringId = getRevenueCatBoosterOfferingId(boosterType, {
      type: offer.kind,
      amount: offer.amount,
      cost: offer.cost,
      currency: "usd",
    });
    if (!offeringId) return null;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return null;

      const transactionId = result.transaction.transactionIdentifier;
      if (!hasProcessedRevenueCatTransaction(transactionId)) {
        grantBoosters(offer.amount, offer.kind === "single" ? offer.boosterType : undefined);
        markRevenueCatTransactionProcessed(transactionId);
      }

      return {
        success: true,
        title: t("ui.premium_store.booster_added_title", "Booster Cache Updated"),
        message: t(
          "ui.premium_store.booster_added_msg",
          "{label} was added to your stash.",
          { label: offer.packLabel }
        ),
        tone: offer.kind === "all" ? "bonus" : "success",
      };
    } catch (error) {
      console.error("Premium booster purchase failed", error);
      return {
        success: false,
        title: t("ui.purchase_failed", "Purchase Failed"),
        message: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        tone: "error",
      };
    }
  };

  const handleBundlePurchase = async (bundleId: PremiumBundleId): Promise<PremiumStorePurchaseResult | null> => {
    if (!isNativePlatform) return null;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(getRevenueCatBundleOfferingId(bundleId));
      if (result.cancelled) return null;

      const transactionId = result.transaction.transactionIdentifier;
      const alreadyGranted = hasProcessedRevenueCatTransaction(transactionId);

      if (alreadyGranted) {
        return {
          success: true,
          title: t("ui.premium_store.bundle_claimed_title", "Bundle Claimed"),
          message: t("ui.purchase_already_applied", "This purchase was already applied to your profile."),
          tone: "bonus",
        };
      }

    if (bundleId === "fishermans_start") {
      grantPermanentDoubloons(400);
      addPassCards(2);
      setPassCardsState(getPassCards());
      grantBoosters(1);
      markRevenueCatTransactionProcessed(transactionId);
      return {
        success: true,
        title: t("ui.premium_store.bundle_claimed_title", "Bundle Claimed"),
        message: t(
          "ui.premium_store.bundle_claimed_fishermans_start",
          "Fisherman's Start delivered 400 Doubloons, 2 Pass Cards, and 1 of every Booster."
        ),
        tone: "success",
      };
    }

    if (bundleId === "sailors_voyage_pack") {
      grantPermanentDoubloons(1600);
      addPassCards(3);
      setPassCardsState(getPassCards());
      grantBoosters(2);
      markRevenueCatTransactionProcessed(transactionId);
      return {
        success: true,
        title: t("ui.premium_store.bundle_claimed_title", "Bundle Claimed"),
        message: t(
          "ui.premium_store.bundle_claimed_sailors_voyage_pack",
          "Sailor's Voyage Pack delivered 1,600 Doubloons, 3 Pass Cards, and 2 of every Booster."
        ),
        tone: "success",
      };
    }

    if (bundleId === "captains_fleet_chest") {
      grantPermanentDoubloons(3500);
      addPassCards(6);
      setPassCardsState(getPassCards());
      grantBoosters(4);
      markRevenueCatTransactionProcessed(transactionId);
      return {
        success: true,
        title: t("ui.premium_store.bundle_claimed_title", "Bundle Claimed"),
        message: t(
          "ui.premium_store.bundle_claimed_captains_fleet_chest",
          "Captain's Fleet Chest delivered 3,500 Doubloons, 6 Pass Cards, and 4 of every Booster."
        ),
        tone: "success",
      };
    }

    const alreadyOwned = isVehicleOwned("t6");
    const doubloonReward = alreadyOwned ? 10000 : 8500;
    grantPermanentDoubloons(doubloonReward);
    addPassCards(12);
    setPassCardsState(getPassCards());
    grantBoosters(8);

    if (!alreadyOwned) {
      buyVehicle("t6");
      notifyEconomyChange();
    }
    markRevenueCatTransactionProcessed(transactionId);

    return {
      success: true,
      title: alreadyOwned
        ? t("ui.premium_store.legend_comp_applied", "Legend Compensation Applied")
        : t("ui.premium_store.legend_bundle_opened", "Legend Bundle Opened"),
      message: alreadyOwned
        ? t(
            "ui.premium_store.bundle_claimed_admirals_legend_owned",
            "{boat} was already unlocked, so Admiral's Legend Bundle delivered {amount} Doubloons, including bonus compensation.",
            { boat: trawlerName, amount: doubloonReward.toLocaleString() }
          )
        : t(
            "ui.premium_store.bundle_claimed_admirals_legend_new",
            "Admiral's Legend Bundle delivered {amount} Doubloons, 12 Pass Cards, 8 of every Booster, and unlocked {boat}.",
            { amount: doubloonReward.toLocaleString(), boat: trawlerName }
          ),
      tone: alreadyOwned ? "bonus" : "success",
    };
    } catch (error) {
      console.error("Bundle purchase failed", error);
      return {
        success: false,
        title: t("ui.purchase_failed", "Purchase Failed"),
        message: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        tone: "error",
      };
    }
  };

  const handleRestorePurchases = async () => {
    if (!isNativePlatform) {
      toast({
        title: t("ui.restore_purchases_failed_title", "Restore Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: "destructive",
      });
      return;
    }

    try {
      await revenueCatService.initialize();
      const { customerInfo } = await revenueCatService.restorePurchases();
      const activeEntitlement = getActivePremiumEntitlement(customerInfo);

      if (activeEntitlement?.expirationDateMillis) {
        setPremiumExpiryAt(activeEntitlement.expirationDateMillis);
      } else {
        setPremiumExpiryAt(0);
      }

      setPremiumActiveState(Boolean(activeEntitlement?.isActive));
      notifyEconomyChange();

      if (activeEntitlement?.isActive) {
        toast({
          title: t("ui.restore_purchases_success_title", "Purchases Restored"),
          description: t(
            "ui.restore_purchases_success_msg",
            "Your available premium purchases have been restored successfully."
          ),
        });
      } else {
        toast({
          title: t("ui.restore_purchases_empty_title", "No Purchases Found"),
          description: t(
            "ui.restore_purchases_empty_msg",
            "No active purchases were found to restore for this Apple ID."
          ),
        });
      }
    } catch (error) {
      console.error("Restore purchases failed", error);
      toast({
        title: t("ui.restore_purchases_failed_title", "Restore Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: "destructive",
      });
    }
  };

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden overflow-y-auto bg-sky-100 p-4 pt-safe-32 pb-safe-8 font-sans md:justify-start md:px-6 md:pb-10 md:pt-safe-32"
      onClickCapture={(event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest('button, a, [data-click-sfx="true"]')) {
          AudioManager.getInstance().playSfx('click');
        }
      }}
    >
      <style>{`
        .pt-safe-32 { padding-top: calc(env(safe-area-inset-top) + 1.5rem); }
        .pb-safe-8 { padding-bottom: calc(env(safe-area-inset-bottom) + 1.5rem); }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-yellow-200 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-300 rounded-full blur-3xl opacity-50" />

      {/* Main Card */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center rounded-3xl border-4 border-white bg-white/80 px-6 py-4 text-center shadow-2xl backdrop-blur-md md:max-w-[980px] md:min-h-[calc(100dvh-72px)] md:rounded-[40px] md:px-10 md:py-8">
        <button
          onClick={() => setShowPremiumStore(true)}
          aria-label={t("common.store", "Store")}
          className="absolute left-3 top-3 z-[20] flex h-10 w-[112px] items-center justify-center gap-1.5 overflow-hidden rounded-xl border border-amber-200 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-2 text-amber-950 shadow-lg shadow-amber-300/35 transition-all hover:scale-105 hover:shadow-amber-400/45 active:scale-95"
        >
          <span className="text-[16px] leading-none">🛒</span>
          <span className="min-w-0 flex-1 text-[12px] font-extrabold uppercase tracking-[0.02em] leading-none">
            <AutoShrinkText maxFontSize={currentLanguage === "fr" || currentLanguage === "ru" ? 11 : 12}>
              {t("common.store", "Store")}
            </AutoShrinkText>
          </span>
        </button>

        <div className="absolute top-4 right-4 z-[20] flex items-center gap-2">
          <button
            onClick={() => setLocation("/achievements")}
            className="p-2 rounded-xl bg-slate-100/50 backdrop-blur-sm text-amber-500 hover:bg-slate-200/50 active:scale-95 transition-all"
            aria-label="Achievements"
          >
            <Trophy className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-xl bg-slate-100/50 backdrop-blur-sm text-blue-500 hover:bg-slate-200/50 active:scale-95 transition-all"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
        
        {/* Logo / Icon Area */}
        <div className="z-0 -mb-4 -mt-2 flex -rotate-6 items-center justify-center transition-transform duration-500 hover:rotate-0 md:-mb-2 md:mt-4">
          <img
            src="/assets/home-logo-emblem.png"
            alt="Logo"
            className="h-auto w-[288px] scale-105 object-contain drop-shadow-md md:w-[420px]"
          />
        </div>

        <h1 className="text-3xl font-display font-black mb-4 mt-2 text-shadow relative z-10">
          <AutoShrinkText
            maxFontSize={30}
            className="[&>span]:font-black [&>span]:bg-clip-text [&>span]:text-transparent [&>span]:bg-gradient-to-r [&>span]:from-black [&>span]:to-sky-400"
          >
            {t('ui.logo_text', "The Boatman's Tale")}
          </AutoShrinkText>
        </h1>

        <div className="mt-2 w-full md:mt-4">
          <div className="hide-scrollbar flex gap-4 overflow-x-auto pb-2 snap-x md:gap-5 md:pb-3">
            {/* Fish & Environment Cards */}
            {[
              { id: 'bubble', color: '#E8F4FD', img: '/assets/fish/bubble_fish.png', w: 96, h: 72 },
              { id: 'sakura', color: '#FDF0F5', img: '/assets/fish/sakura_fish.png', w: 104, h: 80 },
              { id: 'zap', color: '#FFF6C7', img: '/assets/fish/zap_fish.png', w: 96, h: 72 },
              { id: 'candy', color: '#FFE5EE', img: '/assets/fish/candy_fish.png', w: 96, h: 72 },
              { id: 'moon', color: '#EEF2FF', img: '/assets/fish/moon_fish.png', w: 96, h: 72 },
              { id: 'lava', color: '#FFE3D6', img: '/assets/fish/lava_fish.png', w: 96, h: 72 },
              { id: 'crystal', color: '#EEE8FF', img: '/assets/fish/crystal_fish.png', w: 96, h: 72 },
              { id: 'leaf', color: '#FFE9D6', img: '/assets/fish/leaf_fish.png', w: 96, h: 72 },
              { id: 'tide', color: '#E6F4FF', img: '/assets/fish/tide_fish.png', w: 96, h: 72 },
              { id: 'galaxy', color: '#F0EBFF', img: '/assets/fish/galaxy_fish.png', w: 96, h: 72 },
              { id: 'mushroom', color: '#FFE7E7', img: '/assets/fish/mushroom_fish.png', w: 96, h: 72 },
              { id: 'king', color: '#FFF4D6', img: '/assets/fish/king_fish.png', w: 104, h: 78 },
              { id: 'coral', color: '#FFF3E0', img: '/assets/environment/coral.png', w: 128, h: 92, danger: true },
              { id: 'sea_kelp', color: '#E8F6EC', img: '/assets/environment/sea_kelp.png', w: 110, h: 84, danger: true },
              { id: 'sea_rock', color: '#EEF2F5', img: '/assets/environment/sea_rock.png', w: 110, h: 84, danger: true },
              { id: 'gold_doubloon', color: '#FFF8E1', img: '/assets/environment/gold_doubloon.png', w: 96, h: 72 },
              { id: 'whirlpool', color: '#E1F5FE', img: '/assets/environment/whirlpool.png', w: 96, h: 72, danger: true },
              { id: 'sunken_boat', color: '#EFEBE9', img: '/assets/environment/sunken_boat.png', w: 96, h: 72, danger: true },
              { id: 'shark_skeleton', color: '#FAFAFA', img: '/assets/environment/shark_skeleton.png', w: 110, h: 80 },
              { id: 'anchor', color: '#ECEFF1', img: '/assets/environment/anchor.png', w: 110, h: 80 },
              { id: 'shell', color: '#FFF3E0', img: '/assets/environment/shell.png', w: 110, h: 80 },
              { id: 'env_bubbles', color: '#F0F9FF', img: '/assets/environment/bubbles.png', w: 110, h: 80 },
            ].map(item => {
              const entityName = t(`entities.${item.id}.name`, item.id);
              return (
                <div
                  key={item.id}
                  data-click-sfx="true"
                  onClick={() => handleCardClick(item.id as FishClass)}
                  className="cursor-pointer flex-shrink-0 w-[120px] rounded-[16px] border border-black/25 p-3 pt-4 flex flex-col items-center justify-center shadow-sm hover:scale-105 transition-transform duration-150 snap-center group"
                  style={{ backgroundColor: item.color }}
                >
                  <div className="w-[80px] h-[84px] flex items-center justify-center mb-2 relative">
                    <img
                      src={item.img}
                      alt={entityName}
                      className="object-contain group-hover:scale-110 transition-transform duration-300"
                      style={{ width: item.w, height: item.h }}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-700 text-center leading-tight min-h-[34px] flex items-center justify-center">
                    {entityName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Shop Section */}
        <div className="mt-2 w-full rounded-2xl border-2 border-slate-100 bg-slate-50 p-2 md:mt-4 md:rounded-[28px] md:p-4">
          <div className="flex gap-0 justify-between overflow-x-auto overflow-y-hidden pb-1 hide-scrollbar">
            {[
              { id: 'harpoon', img: '/assets/boosters/harpoon.png', color: 'text-yellow-600', count: globalBoosters.harpoon, label: t('common.harpoon', 'Harpoon') },
              { id: 'net', img: '/assets/boosters/net.png', color: 'text-blue-600', count: globalBoosters.net, label: t('common.net', 'Net') },
              { id: 'tnt', img: '/assets/boosters/tnt.png', color: 'text-red-600', count: globalBoosters.tnt, label: t('common.tnt', 'TNT') },
              { id: 'anchor', img: '/assets/boosters/the_anchor.png', color: 'text-slate-600', count: globalBoosters.anchor, label: t('common.anchor_booster', 'Anchor') },
            ].map(booster => (
              <button
                key={booster.id}
                onClick={() => setPurchaseBoosterType(booster.id as BoosterType)}
                className="flex-1 flex flex-col items-center bg-transparent rounded-xl px-1 py-2 hover:scale-105 hover:-translate-y-1 transition-all shrink-0 min-w-[70px]"
              >
                <img src={booster.img} alt={booster.label} className="w-20 h-20 max-w-none object-contain scale-125 hover:scale-150 transition-transform origin-center drop-shadow-md mb-0" />
                <span className="text-[11px] font-extrabold text-slate-700 bg-white/50 px-2 py-0.5 rounded-full backdrop-blur-sm z-10 relative">{booster.label}</span>
                <span className={`text-sm font-black ${booster.color} leading-tight`}>{booster.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 w-full space-y-3 md:mt-auto md:pt-6">
          <Link href={!tutorialDone ? "/game" : "/garage"}>
            <button className={`w-full group relative overflow-hidden ${!tutorialDone ? 'bg-amber-500 shadow-amber-500/25' : 'bg-primary shadow-blue-500/25'} text-white p-4 rounded-2xl font-bold text-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]`}>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <div className="relative flex items-center justify-center gap-3 text-shadow-sm">
                <Play className="w-6 h-6 fill-current" />
                {!tutorialDone ? t('ui.play_tutorial', 'PLAY TUTORIAL') : t('ui.play_game', 'PLAY THE GAME')}
              </div>
            </button>
          </Link>
        </div>
      </div>

      {/* Modals */}
      {showWelcomeModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-[32px] border-4 border-slate-100 bg-white p-8 shadow-2xl md:max-w-[760px]">
            <div className="text-center mb-6">
              <div className="text-2xl font-bold text-slate-800 font-display">
                Select Your Language / Dilinizi Seçin
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 md:grid-cols-4">
              {LANGUAGE_OPTIONS.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => selectLanguage(lang.code)}
                  className={`flex items-center justify-center gap-2 px-4 py-4 rounded-2xl border-2 transition-all ${
                    currentLanguage === lang.code
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200'
                  }`}
                >
                  <span className="text-2xl leading-none">{lang.flag}</span>
                  <span className="font-black uppercase text-xs tracking-wider">{lang.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isTrackingOnboarding && (
        <div className="fixed inset-0 z-[540] flex items-center justify-center bg-slate-950/88 backdrop-blur-md p-4">
          <div className="w-full max-w-sm rounded-[32px] border-4 border-sky-100 bg-white p-8 text-center shadow-2xl md:max-w-[560px]">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[28px] bg-sky-100 text-sky-600">
              <Loader2 className="h-10 w-10 animate-spin" />
            </div>
            <h2 className="mt-5 text-3xl font-display font-black text-slate-900">
              {t("ui.onboarding_tracking_title", "Preparing Your Voyage")}
            </h2>
            <p className="mt-3 text-sm font-medium leading-6 text-slate-500">
              {t(
                "ui.onboarding_tracking_desc",
                "We're requesting ad tracking permission before the first launch flow continues.",
              )}
            </p>
          </div>
        </div>
      )}

      <LegalConsentModal
        isOpen={showLegalConsentModal}
        privacyAccepted={initialPrivacyAccepted}
        termsAccepted={initialTermsAccepted}
        onPrivacyAcceptedChange={setInitialPrivacyAccepted}
        onTermsAcceptedChange={setInitialTermsAccepted}
        onOpenPrivacy={() => openExternalDocument("https://nbgapp.me/boatman-privacy.html")}
        onOpenTerms={() => openExternalDocument("https://nbgapp.me/boatman-terms.html")}
        onContinue={handleInitialLegalContinue}
      />

      {showSettings && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-[32px] border-4 border-slate-100 bg-white p-8 shadow-2xl md:max-w-[760px] md:p-10">
            <button 
              onClick={() => {
                setShowSettings(false);
                setLanguageDropdownOpen(false);
              }}
              className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 rounded-2xl bg-blue-50 text-blue-500">
                <Settings className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">{t('ui.settings', 'Settings')}</h2>
            </div>

            <div className="space-y-6">
              {/* Language Selector */}
              <div>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
                  <Globe className="w-4 h-4" />
                  {t('common.language', 'Language')}
                </label>
                <div ref={languageDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setLanguageDropdownOpen((v) => !v)}
                    className="w-full flex items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-4 py-4 text-sm font-bold text-slate-600 hover:bg-white hover:border-primary/20 transition-all"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-2xl leading-none">{selectedLanguageOption.flag}</span>
                      <span className="font-black uppercase tracking-wider">{selectedLanguageOption.label}</span>
                    </span>
                  </button>

                  {languageDropdownOpen && (
                    <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border-2 border-slate-100 shadow-2xl overflow-hidden z-50">
                      <div className="max-h-64 overflow-y-auto hide-scrollbar">
                        {LANGUAGE_OPTIONS.map((lang) => (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => selectLanguage(lang.code)}
                            className={`w-full flex items-center gap-3 px-4 py-3 text-left font-bold transition-colors ${
                              currentLanguage === lang.code
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="text-xl leading-none">{lang.flag}</span>
                            <span className="uppercase tracking-wider">{lang.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4 rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-4 py-4">
                <div className="flex items-center justify-between text-sm font-bold text-slate-400 uppercase tracking-wider">
                  <span>{t('ui.sound_settings', 'Sound Settings')}</span>
                  <button
                    onClick={() => {
                      if (audioMuted) {
                        AudioManager.getInstance().unmute();
                        setAudioMuted(false);
                      } else {
                        AudioManager.getInstance().mute();
                        setAudioMuted(true);
                      }
                    }}
                    className={`relative h-8 w-24 rounded-full transition-colors ${audioMuted ? "bg-slate-300" : "bg-blue-500"}`}
                  >
                    <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${audioMuted ? "left-1" : "left-[3.25rem]"}`} />
                    <span className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-black text-white">
                      <span className={!audioMuted ? "opacity-100" : "opacity-40"}>ON</span>
                      <span className={audioMuted ? "opacity-100" : "opacity-40"}>OFF</span>
                    </span>
                  </button>
                </div>

                <div>
                  <label className={`flex items-center justify-between gap-3 mb-2 ${audioMuted ? "opacity-50" : ""}`}>
                    <span className="flex items-center gap-2 text-sm font-black text-slate-700">
                      <Music className="w-4 h-4 text-slate-500" />
                      {t('ui.music_volume', 'Music Volume')}
                    </span>
                    <span className="text-sm font-black text-slate-600">%{musicVolumePercent}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={musicVolumePercent}
                    disabled={audioMuted}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      setMusicVolumePercent(value);
                      AudioManager.getInstance().setMusicVolume(value / 100);
                    }}
                    className="w-full accent-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className={`flex items-center justify-between gap-3 mb-2 ${audioMuted ? "opacity-50" : ""}`}>
                    <span className="flex items-center gap-2 text-sm font-black text-slate-700">
                      <Volume2 className="w-4 h-4 text-slate-500" />
                      {t('ui.sfx_volume', 'SFX Volume')}
                    </span>
                    <span className="text-sm font-black text-slate-600">%{sfxVolumePercent}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={sfxVolumePercent}
                    disabled={audioMuted}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      setSfxVolumePercent(value);
                      AudioManager.getInstance().setSfxVolume(value / 100);
                    }}
                    className="w-full accent-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Admin Mode Toggle */}
              <div className="flex items-center justify-between rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-4 py-3 text-sm font-bold text-slate-600">
                <span className="flex items-center gap-2 italic uppercase">
                  <Lock className="w-4 h-4 opacity-50" />
                  {t('ui.admin_mode', 'Admin Mode')}
                </span>
                <button
                  onClick={() => {
                    const next = !isAdminMode;
                    setAdminMode(next);
                    setIsAdminMode(next);
                  }}
                  className={`relative h-8 w-24 rounded-full transition-colors ${isAdminMode ? "bg-yellow-400" : "bg-slate-200"}`}
                >
                  <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${isAdminMode ? "left-[3.25rem]" : "left-1"}`} />
                  <span className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-black text-slate-800">
                    <span className={isAdminMode ? "opacity-100" : "opacity-30"}>ADM</span>
                    <span className={!isAdminMode ? "opacity-100" : "opacity-30"}>USR</span>
                  </span>
                </button>
              </div>

              {/* Levels Selector */}
              <button
                onClick={() => {
                  setShowLevelPicker(true);
                }}
                className="w-full flex items-center justify-between rounded-2xl border-2 border-slate-100 bg-slate-50/50 px-4 py-4 text-sm font-bold text-slate-600 hover:bg-white hover:border-primary/20 transition-all"
              >
                <span className="flex items-center gap-2 italic uppercase">
                  <Anchor className="w-4 h-4 opacity-50" />
                  {t('ui.select_level', 'Select Level')}
                </span>
                <span className="text-primary font-black bg-blue-50 px-3 py-1 rounded-lg">
                  {isAdminMode
                    ? (adminSelectedStartLevel === 1 ? t('ui.tutorial', "Tutorial") : `${t('common.level', 'Level')} ${adminSelectedStartLevel - 1}`)
                    : (tutorialDone ? `${t('common.level', 'Level')} ${effectiveUserStartLevel - 1}` : t('ui.tutorial', 'Tutorial'))}
                </span>
              </button>

              {/* Reset Progress Button */}
              <div className="pt-4 border-t border-slate-100">
                <button
                  onClick={() => void handleRestorePurchases()}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-emerald-50 text-emerald-600 font-bold hover:bg-emerald-100 transition-colors mb-3"
                >
                  <RotateCcw className="w-5 h-5" />
                  {t('ui.restore_purchases', 'Restore Purchases')}
                </button>

                <button
                  onClick={() => {
                    if (confirm(t('ui.reset_confirm', 'Are you sure? This will reset all your progress!'))) {
                      resetProfile(VEHICLES.map(v => v.id));
                      restartAppToFirstLaunch("/");
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-red-50 text-red-500 font-bold hover:bg-red-100 transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  {t('ui.reset_progress', 'Reset Progress')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedEntity && (
        <InfoCard
          entityKey={selectedEntity}
          onClose={() => setSelectedEntity(null)}
        />
      )}

      {showDailyReward && (
        <DailyRewardModal
          onClaim={() => {
            const result = dailyRewardManager.claim();
            if (result === "claimed") {
              setDailyRewardClaimedToday(true);
              syncEconomyState();
            }
            return result;
          }}
          onClose={() => {
            dailyRewardManager.dismissForSession();
            setShowDailyReward(false);
          }}
          currentDay={dailyRewardManager.getStreakDay()}
          currentReward={dailyRewardManager.getCurrentReward()}
          allRewards={dailyRewardManager.getAllRewards()}
        />
      )}

      <PremiumStoreModal
        isOpen={showPremiumStore}
        onClose={() => setShowPremiumStore(false)}
        balances={{
          doubloons: permanentDoubloons,
          passCards: passCardsCount,
          boosters: {
            harpoon: globalBoosters.harpoon,
            net: globalBoosters.net,
            tnt: globalBoosters.tnt,
            anchor: globalBoosters.anchor,
          },
        }}
        premiumActive={premiumActive}
        onBundlePurchase={handleBundlePurchase}
        onGoldPurchase={handleGoldPurchase}
        onPassCardPurchase={handlePremiumPassCardPurchase}
        onBoosterPurchase={handlePremiumBoosterPurchase}
        onPremiumPurchase={handlePremiumPurchase}
        priceCatalog={revenueCatPriceCatalog}
      />

      {purchaseBoosterType && (
        <BoosterPurchaseModal
          isOpen={true}
          onClose={() => setPurchaseBoosterType(null)}
          boosterType={purchaseBoosterType}
          priceLabels={boosterPriceLabels}
          onPurchase={handleBoosterPurchase}
        />
      )}

      {showPassCardPurchase && (
        <PassCardPurchaseModal 
          onClose={() => setShowPassCardPurchase(false)}
          priceLabels={passCardPriceLabels}
          onPurchase={(amount) => handlePassCardPurchase(amount)}
        />
      )}

      {showLevelPicker && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-[28px] border-4 border-slate-100 bg-white p-6 shadow-2xl md:max-w-[840px] md:p-8">
            <button
              onClick={() => setShowLevelPicker(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-center mb-4">
              <div className="text-xl font-bold text-slate-800">{t('ui.levels_title', 'LEVELS')}</div>
              <div className="text-xs text-slate-500 mt-1">
                {isAdminMode ? t('ui.admin_mode_msg', "Admin mode selection") : t('ui.unlocked_up_to', `Unlocked up to L{level}`, { level: userUnlockedLevel })}
              </div>
            </div>
            <div className="hide-scrollbar grid max-h-[420px] grid-cols-5 gap-2 overflow-y-auto pr-1 md:max-h-[560px] md:grid-cols-8 md:gap-3">
              {Array.from({ length: 100 }, (_, i) => i + 1).map(num => {
                const internalLevel = num;
                const isSelected = isAdminMode
                  ? internalLevel === adminSelectedStartLevel
                  : internalLevel === effectiveUserStartLevel;
                const isLocked = !isAdminMode && internalLevel > userUnlockedLevel;
                const isTutorial = internalLevel === 1;

                if (!isAdminMode && isTutorial && tutorialDone) return null;

                return (
                  <button
                    key={num}
                    onClick={() => {
                      if (isLocked) return;
                      if (isAdminMode) {
                        setAdminSelectedStartLevelState(internalLevel);
                        setSelectedStartLevel(internalLevel);
                      } else {
                        setUserSelectedStartLevelState(internalLevel);
                        setUserSelectedStartLevel(internalLevel);
                      }
                      setShowLevelPicker(false);
                    }}
                    className={`
                      h-12 rounded-xl flex items-center justify-center font-bold text-sm transition-all relative
                      ${isLocked ? 'bg-slate-50 text-slate-300 cursor-not-allowed' :
                        isSelected ? 'bg-primary text-white shadow-lg shadow-blue-200 scale-105 z-10' :
                        'bg-slate-100 text-slate-600 hover:bg-slate-200'}
                    `}
                  >
                    {isLocked && <Lock className="w-3 h-3 absolute top-1 right-1 opacity-40" />}
                    {isTutorial ? "Tut" : num - 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Admin Mode Switch (Hidden toggle) */}
      <div 
        className="fixed bottom-4 left-4 w-8 h-8 opacity-0 hover:opacity-10 cursor-pointer z-50"
        onClick={() => {
          const next = !isAdminMode;
          setIsAdminMode(next);
          setAdminMode(next);
        }}
      />
    </div>
  );
}
