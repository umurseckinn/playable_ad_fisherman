import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Clock, Fuel, Anchor, Pause, Home as HomeIcon, Play, Bomb, X, Music, Volume2 } from "lucide-react";
import { GameEngine, CANVAS_WIDTH, CANVAS_HEIGHT, SEA_LEVEL_Y, LEVEL_CONFIG, type CatchMeta } from "@/game/GameEngine";
import { type TutorialState } from "@/game/TutorialManager";
import { LEVEL_NAMES } from "@/game/levelNames";
import { VEHICLES, getDerivedUpgradeLevel, getEffectiveStats } from "@/game/vehicles";
import {
  getActiveVehicleId,
  getStoFlags,
  getRodFlags,
  submitPersonalBest,
  type RunScoreBreakdown,
  getStartLevelForMode,
  updateUserUnlockedLevel,
  getPermanentCoins,
  setPermanentCoins,
  isTutorialCompleted,
  setTutorialCompleted,
  hasTutorialCaught,
  markTutorialCatch,
  spendPermanentCoins,
  getPassCards,
  usePassCard,
  addPassCards,
  isPremiumActive,
  setRevenueCatPremiumExpiryAt,
  initRunRights,
  consumeRunRight,
  getRunRightCount,
  RUN_RIGHT_KEYS
} from "@/game/storage";
import { OBJECT_MATRIX, type GameState, type CurseType, type InventoryItem, type FishClass } from "@/game/types";
import { GameOverModal } from "@/components/GameOverModal";
import { GameOverContinueModal } from "@/components/GameOverContinueModal";
import { AdFreeContinueModal } from "@/components/AdFreeContinueModal";
import { AdFreeInfoModal } from "@/components/AdFreeInfoModal";
import { CursedLevelCard } from "@/components/CursedLevelCard";
import { PassCardPurchaseModal } from "@/components/PassCardPurchaseModal";
import { BoosterPurchaseModal, type BoosterType, type PurchasePackage } from "@/components/BoosterPurchaseModal";
import { InsufficientFuelModal } from "@/components/InsufficientFuelModal";
import { InsufficientRepairModal } from "@/components/InsufficientRepairModal";
import { RegionIntroCard } from "@/components/RegionIntroCard";
import { WelcomeGiftModal } from "@/components/WelcomeGiftModal";
import { MarketTutorialOverlay, MarketTutorialStep } from "@/components/MarketTutorialOverlay";
import { InfoCard } from "@/components/InfoCard";
import { FishDiscoveryOverlay } from "@/components/FishDiscoveryOverlay";
import { ItemRewardOverlay } from "@/components/ItemRewardOverlay";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

import { t } from "@/lib/i18n";
import { vibrateLong } from "@/lib/haptics";
import { type GameOverScenario } from "@/components/game-over-theme";
import { toast } from "@/hooks/use-toast";
import { isFishDiscoveryType, type DiscoveryFishId } from "@/constants/fishThemes";
import { getRevenueCatPriceLabel, useRevenueCatPriceCatalog } from "@/hooks/useRevenueCatPriceCatalog";
import { isRewardItemType } from "@/constants/itemThemes";
import { useItemRewardAnimation } from "@/hooks/useItemRewardAnimation";
import { AudioManager } from "@/managers/AudioManager";
import { AchievementManager } from "@/managers/AchievementManager";
import { adMobService } from "@/services/AdMobService";
import { revenueCatService } from "@/services/RevenueCatService";
import {
  REVENUECAT_PREMIUM_ENTITLEMENT_IDS,
  getActivePremiumEntitlement,
  getRevenueCatBoosterOfferingId,
  getRevenueCatPassOfferingId,
  getRevenueCatPremiumOfferingId,
  getRevenueCatSingleBoosterOfferingId,
  hasProcessedRevenueCatTransaction,
  markRevenueCatTransactionProcessed,
} from "@/services/RevenueCatCatalog";

const MARKET_REWARDED_AD_LIMIT = 10;
const TABLET_MIN_SCREEN_SIDE = 768;
const MAX_TABLET_RENDER_DPR = 2;

type GameRenderMetrics = {
  canvasWidth: number;
  canvasHeight: number;
  scaleX: number;
  scaleY: number;
};

type AppStateChangeEvent = {
  isActive: boolean;
};

type CapacitorAppPlugin = {
  addListener(
    eventName: "appStateChange",
    listenerFunc: (state: AppStateChangeEvent) => void,
  ): Promise<{ remove: () => Promise<void> }>;
};

const CapacitorApp = registerPlugin<CapacitorAppPlugin>("App");

const DEFAULT_GAME_RENDER_METRICS: GameRenderMetrics = {
  canvasWidth: CANVAS_WIDTH,
  canvasHeight: CANVAS_HEIGHT,
  scaleX: 1,
  scaleY: 1,
};

function isTabletSizedScreen() {
  if (typeof window === "undefined") return false;
  const screenWidth = window.screen?.width ?? window.innerWidth;
  const screenHeight = window.screen?.height ?? window.innerHeight;
  return Math.min(screenWidth, screenHeight) >= TABLET_MIN_SCREEN_SIDE;
}

function getTabletRenderMetrics(container: HTMLElement | null): GameRenderMetrics {
  if (!container || typeof window === "undefined") {
    return DEFAULT_GAME_RENDER_METRICS;
  }

  const rect = container.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return DEFAULT_GAME_RENDER_METRICS;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, MAX_TABLET_RENDER_DPR);
  const canvasWidth = Math.max(CANVAS_WIDTH, Math.round(rect.width * dpr));
  const canvasHeight = Math.max(CANVAS_HEIGHT, Math.round(rect.height * dpr));

  return {
    canvasWidth,
    canvasHeight,
    scaleX: canvasWidth / CANVAS_WIDTH,
    scaleY: canvasHeight / CANVAS_HEIGHT,
  };
}

function configureCanvasForRenderMetrics(
  context: CanvasRenderingContext2D | null | undefined,
  metrics: GameRenderMetrics,
) {
  if (!context) return;
  context.setTransform(metrics.scaleX, 0, 0, metrics.scaleY, 0, 0);
  context.imageSmoothingEnabled = true;
}

export default function Game() {
  const [, setLocation] = useLocation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const whirlpoolImgRef = useRef<HTMLImageElement>(null);
  const playAreaRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const harpoonDiscoveryBatchRef = useRef<Array<{ type: FishClass; name: string }>>([]);
  const harpoonDiscoveryTimerRef = useRef<number | null>(null);
  const lastStorageWarningStatusRef = useRef<'normal' | 'almost_full' | 'sinking'>('normal');
  const pendingCompletedLevelRef = useRef<number | null>(null);
  const runHadHookBreakBeforeLevel10Ref = useRef(false);
  const [gameState, setGameState] = useState<"playing" | "gameover" | "shop" | "win">("playing");
  const initialLevel = getStartLevelForMode();
  const readRunRights = useCallback(() => ({
    fullRefill: getRunRightCount(RUN_RIGHT_KEYS.fullRefill),
    storageRefill: getRunRightCount(RUN_RIGHT_KEYS.storageRefill),
    rodRefill: getRunRightCount(RUN_RIGHT_KEYS.rodRefill),
    storageSaves: getRunRightCount(RUN_RIGHT_KEYS.storageSaves),
    rodSaves: getRunRightCount(RUN_RIGHT_KEYS.rodSaves),
  }), []);

  const [score, setScore] = useState(0);
  const [scoreBreakdown, setScoreBreakdown] = useState<RunScoreBreakdown | null>(null);
  const runStats = useRef({ totalCoins: 0, kingFishCount: 0, maxLevel: initialLevel });
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [anchorEffectTimer, setAnchorEffectTimer] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(initialLevel);
  const [fuelCost, setFuelCost] = useState<number>(50);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [currentStorage, setCurrentStorage] = useState(0);
  const [buoyancyOffset, setBuoyancyOffset] = useState(0);
  const [weightDisplayOffset, setWeightDisplayOffset] = useState(0);
  const [lavaBurnMs, setLavaBurnMs] = useState(0); // Drive the lava warning label without faking stored weight.
  const [isSinking, setIsSinking] = useState(false); // Freeze storage UI once the run has truly started sinking.
  const activeVehicleId = getActiveVehicleId();
  const activeVehicle = VEHICLES.find(vehicle => vehicle.id === activeVehicleId) ?? VEHICLES[0];
  const ownedSto = getStoFlags(activeVehicle.id);
  const ownedRod = getRodFlags(activeVehicle.id);
  const effectiveStats = getEffectiveStats(activeVehicle, ownedSto.map(Number), ownedRod.map(Number));
  const derivedRodLevel = getDerivedUpgradeLevel(ownedRod);
  const derivedBoatLevel = getDerivedUpgradeLevel(ownedSto);

  const [hookAttempts, setHookAttempts] = useState(effectiveStats.castAttempts);
  const [maxHookAttempts, setMaxHookAttempts] = useState(effectiveStats.castAttempts);
  const [activeCurse, setActiveCurse] = useState<CurseType>('none');
  const [curseTimerMs, setCurseTimerMs] = useState(0);
  const [curseCard, setCurseCard] = useState<CurseType | null>(null);
  const [gameOverScenario, setGameOverScenario] = useState<GameOverScenario>("default");
  const [isPaused, setIsPaused] = useState(false);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [purchaseBoosterType, setPurchaseBoosterType] = useState<BoosterType | null>(null);
  const [showFuelModal, setShowFuelModal] = useState(false);
  const [showPassCardPurchase, setShowPassCardPurchase] = useState(false);
  const [passCards, setPassCardsState] = useState(() => getPassCards());
  const [showRepairModal, setShowRepairModal] = useState(false);
  const [marketRewardedAdsWatched, setMarketRewardedAdsWatched] = useState(0);
  const [premiumActive, setPremiumActive] = useState(() => isPremiumActive());
  const [showWelcomeGift, setShowWelcomeGift] = useState(false);
  const [showTutorialPassGift, setShowTutorialPassGift] = useState(false);
  const [showMarketTutorial, setShowMarketTutorial] = useState(false);
  const [marketTutorialStep, setMarketTutorialStep] = useState<MarketTutorialStep>('completed');
  const [discoveryFish, setDiscoveryFish] = useState<DiscoveryFishId | null>(null);
  const [discoveryCard, setDiscoveryCard] = useState<FishClass | null>(null);
  const [isGameOverFading, setIsGameOverFading] = useState(false);
  const [continueOffer, setContinueOffer] = useState<{
    reason: string | null;
    scenario: Extract<GameOverScenario, "rod_broken" | "storage_full">;
  } | null>(null);
  const [showAdFreeInfoModal, setShowAdFreeInfoModal] = useState(false);
  const [runRights, setRunRights] = useState(() => readRunRights());
  const initialAudio = AudioManager.getInstance().getVolumes();
  const [pauseAudioMuted, setPauseAudioMuted] = useState(initialAudio.isMuted);
  const [pauseMusicVolumePercent, setPauseMusicVolumePercent] = useState(Math.round(initialAudio.musicVolume * 100));
  const [pauseSfxVolumePercent, setPauseSfxVolumePercent] = useState(Math.round(initialAudio.sfxVolume * 100));
  const [perfStats, setPerfStats] = useState<{
    enabled: boolean;
    fps: number;
    avgFrameMs: number;
    avgUpdateMs: number;
    avgDrawMs: number;
    fishCount: number;
    level: number;
  } | null>(null);
  const [tutorialState, setTutorialState] = useState<TutorialState | null>(null);
  const [tntAim, setTntAim] = useState<{ x: number; y: number } | null>(null);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const [tntDragged, setTntDragged] = useState(false);
  const [tntDragStart, setTntDragStart] = useState<{ x: number; y: number } | null>(null);

  const [upgrades, setUpgrades] = useState({
    rodLevel: derivedRodLevel,
    boatLevel: derivedBoatLevel,
    hasFuel: false,
    storageCapacity: effectiveStats.storage,
    swingSpeed: effectiveStats.swingSpeed,
    castSpeed: effectiveStats.castSpeed,
    returnSpeed: effectiveStats.returnSpeed,
    hookDepth: effectiveStats.hookDepth,
    castAttempts: effectiveStats.castAttempts,
    coralProtection: effectiveStats.coralProtection,
    kelpDuration: effectiveStats.kelpDuration,
  });
  type BoosterState = {
    speed: boolean;
    value: boolean;
    lucky: boolean;
    harpoon: number;
    net: number;
    tnt: number;
    anchor: number;
  };
  const [activeBoosters, setActiveBoosters] = useState<BoosterState>(() => {
    const fallback = {
      speed: false,
      value: false,
      lucky: false,
      harpoon: 0,
      net: 0,
      tnt: 0,
      anchor: 0
    };
    const saved = localStorage.getItem('global_boosters');
    if (saved) {
      try {
        const boosters = JSON.parse(saved);
        return {
          ...fallback,
          ...boosters,
          harpoon: Math.max(0, Math.floor(boosters.harpoon || 0)),
          net: Math.max(0, Math.floor(boosters.net || 0)),
          tnt: Math.max(0, Math.floor(boosters.tnt || 0)),
          anchor: Math.max(0, Math.floor(boosters.anchor || 0))
        };
      } catch {
        localStorage.removeItem('global_boosters');
      }
    }
    return fallback;
  });
  const [selectedBooster, setSelectedBooster] = useState<'harpoon' | 'net' | 'tnt' | 'anchor' | null>(null);
  const shownCurseLevelsRef = useRef<Set<number>>(new Set());
  const curseCardRef = useRef<CurseType | null>(null);
  const pendingCurseRef = useRef<CurseType | null>(null);
  const interstitialAdInFlightRef = useRef(false);
  const rewardedAdInFlightRef = useRef(false);
  const itemRewardAnimation = useItemRewardAnimation();
  const platform = Capacitor.getPlatform();
  const isAndroidPlatform = platform === "android";
  const isNativePlatform = platform === "ios" || platform === "android";
  const [isNativeTablet, setIsNativeTablet] = useState(false);
  const [renderMetrics, setRenderMetrics] = useState<GameRenderMetrics>(DEFAULT_GAME_RENDER_METRICS);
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
  const monthlyAdFreePriceLabel = getRevenueCatPriceLabel(
    revenueCatPriceCatalog,
    "ad_free_monthly",
    "$4.99",
  );
  const yearlyAdFreePriceLabel = getRevenueCatPriceLabel(
    revenueCatPriceCatalog,
    "ad_free_yearly",
    "$34.99",
  );
  const monthlyAdFreePlanLabel = t(
    "ui.premium_store.ad_free_unlock_monthly",
    "Monthly for {price}",
    { price: monthlyAdFreePriceLabel },
  );
  const yearlyAdFreePlanLabel = t(
    "ui.premium_store.ad_free_unlock_yearly",
    "Yearly for {price}",
    { price: yearlyAdFreePriceLabel },
  );

  useEffect(() => {
    return () => {
      if (harpoonDiscoveryTimerRef.current !== null) {
        window.clearTimeout(harpoonDiscoveryTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Every fresh run should restore Ad-Free session rights, regardless of the selected checkpoint.
    initRunRights();
    setPremiumActive(isPremiumActive());
    setRunRights(readRunRights());
  }, [initialLevel, readRunRights]);

  useEffect(() => {
    if (!isNativePlatform) {
      setIsNativeTablet(false);
      setRenderMetrics(DEFAULT_GAME_RENDER_METRICS);
      return;
    }

    const updateTabletLayout = () => {
      const nextIsTablet = isTabletSizedScreen();
      setIsNativeTablet(nextIsTablet);
      setRenderMetrics(nextIsTablet ? getTabletRenderMetrics(playAreaRef.current) : DEFAULT_GAME_RENDER_METRICS);
    };

    updateTabletLayout();

    const resizeObserver = typeof ResizeObserver !== "undefined" && playAreaRef.current
      ? new ResizeObserver(() => updateTabletLayout())
      : null;

    if (resizeObserver && playAreaRef.current) {
      resizeObserver.observe(playAreaRef.current);
    }

    window.addEventListener("resize", updateTabletLayout);

    return () => {
      window.removeEventListener("resize", updateTabletLayout);
      resizeObserver?.disconnect();
    };
  }, [isNativePlatform]);

  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    const bgCtx = bgCanvasRef.current?.getContext("2d");
    configureCanvasForRenderMetrics(ctx, renderMetrics);
    configureCanvasForRenderMetrics(bgCtx, renderMetrics);
  }, [renderMetrics, gameState]);

  const clearAndroidCanvasSurfaces = useCallback(() => {
    if (!isAndroidPlatform) return;

    const fillSurface = (context: CanvasRenderingContext2D | null) => {
      if (!context) return;
      context.save();
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      context.fillStyle = "#04111D";
      context.fillRect(0, 0, context.canvas.width, context.canvas.height);
      context.restore();
    };

    fillSurface(bgCanvasRef.current?.getContext("2d") ?? null);
    fillSurface(canvasRef.current?.getContext("2d") ?? null);

    if (whirlpoolImgRef.current) {
      whirlpoolImgRef.current.style.display = "none";
    }
  }, [isAndroidPlatform]);

  useEffect(() => {
    if (!isPaused) return;
    const volumes = AudioManager.getInstance().getVolumes();
    setPauseAudioMuted(volumes.isMuted);
    setPauseMusicVolumePercent(Math.round(volumes.musicVolume * 100));
    setPauseSfxVolumePercent(Math.round(volumes.sfxVolume * 100));
  }, [isPaused]);

  const hadItemRewardRef = useRef(false);

  const getDiscoveryImagePath = useCallback((key: FishClass) => {
    const envPaths: Partial<Record<FishClass, string>> = {
      coral: "/assets/environment/coral.png",
      sea_kelp: "/assets/environment/sea_kelp.png",
      sea_kelp_horizontal: "/assets/environment/sea_kelp.png",
      sea_rock: "/assets/environment/sea_rock.png",
      sea_rock_large: "/assets/environment/sea_rock.png",
      gold_doubloon: "/assets/environment/gold_doubloon.png",
      whirlpool: "/assets/environment/whirlpool.png",
      sunken_boat: "/assets/environment/sunken_boat.png",
      shark_skeleton: "/assets/environment/shark_skeleton.png",
      anchor: "/assets/environment/anchor.png",
      shell: "/assets/environment/shell.png",
      env_bubbles: "/assets/environment/bubbles.png",
    };

    return envPaths[key] ?? `/assets/fish/${key}_fish.png`;
  }, []);

  useEffect(() => {
    localStorage.setItem('global_boosters', JSON.stringify(activeBoosters));
  }, [activeBoosters]);

  useEffect(() => {
    if (currentLevel !== 1) return;
    setActiveBoosters(prev => {
      const next = {
        ...prev,
        harpoon: Math.max(1, Math.floor(prev.harpoon || 0)),
        net: Math.max(1, Math.floor(prev.net || 0)),
        tnt: Math.max(1, Math.floor(prev.tnt || 0)),
        anchor: Math.max(1, Math.floor(prev.anchor || 0))
      };
      if (engineRef.current) {
        engineRef.current.getState().boosters = { ...next };
      }
      return next;
    });
  }, [currentLevel]);

  useEffect(() => {
    curseCardRef.current = curseCard;
  }, [curseCard]);

  useEffect(() => {
    if (itemRewardAnimation.currentItem) {
      hadItemRewardRef.current = true;
      return;
    }

    if (
      hadItemRewardRef.current &&
      itemRewardAnimation.queue.length === 0 &&
      !discoveryFish &&
      !discoveryCard
    ) {
      hadItemRewardRef.current = false;
      if (engineRef.current) {
        engineRef.current.resume();
        setIsPaused(false);
      }
    }
  }, [discoveryCard, discoveryFish, itemRewardAnimation.currentItem, itemRewardAnimation.queue.length]);

  const finalizeGameOver = useCallback((_reason: string | null, scenario: GameOverScenario = "default") => {
    setIsGameOverFading(true);
    setTimeout(() => {
      setGameState("gameover");
      setGameOverScenario(scenario);

      const lastEngine = engineRef.current;
      if (lastEngine) {
        const finalLevel = currentLevel;

        const baseScore = runStats.current.totalCoins;
        const depthBonus = Math.max(runStats.current.maxLevel, finalLevel) * 50;
        const kingBonus = runStats.current.kingFishCount * 500;
        const totalFinalScore = baseScore + depthBonus + kingBonus;

        let isNewRecord = false;
        isNewRecord = submitPersonalBest(totalFinalScore);
        if (isNewRecord) {
          AchievementManager.getInstance().unlock('personal_best');
        }

        setScoreBreakdown({
          baseScore,
          depthBonus,
          kingBonus,
          finalScore: totalFinalScore,
          isNewRecord
        });
      }
      setIsGameOverFading(false);
    }, 1000);
  }, [score, currentLevel]);

  const handleTriggerGameOver = useCallback((reason: string | null, scenario: GameOverScenario = "default") => {
    if (scenario === "rod_broken" || scenario === "storage_full") {
      setContinueOffer({ reason, scenario });
      return;
    }

    finalizeGameOver(reason, scenario);
  }, [finalizeGameOver]);

  const commitPendingLevelCompletion = useCallback((completedLevel?: number) => {
    const levelToCommit = completedLevel ?? pendingCompletedLevelRef.current;
    if (levelToCommit === null || levelToCommit === undefined) return;

    const am = AchievementManager.getInstance();
    const levelAchMap: Record<number, string> = {
      5: 'level_5',
      10: 'level_10',
      20: 'level_20',
      30: 'level_30',
      40: 'level_40',
      50: 'level_50',
      60: 'level_60',
      70: 'level_70',
      80: 'level_80',
      90: 'level_90',
      100: 'level_100',
    };

    if (levelAchMap[levelToCommit]) {
      am.unlock(levelAchMap[levelToCommit]); // Only grant level-clear achievements when the player truly sets sail onward.
    }
    engineRef.current?.commitLevelCompletionAchievements(); // Commit curse and survival achievements at the same departure moment.
    if (initialLevel <= 1 && levelToCommit >= 10 && !runHadHookBreakBeforeLevel10Ref.current) {
      am.unlock('no_death_10');
    }
    updateUserUnlockedLevel(levelToCommit + 1); // Persist next-level unlocks only after the player leaves the market.
    pendingCompletedLevelRef.current = null;
  }, [initialLevel]);

  const syncStateFromEngine = useCallback(() => {
    const state = engineRef.current?.getState();
    if (!state) return;

    setContinueOffer(null);
    setIsPaused(false);
    setInventory([...state.inventory]);
    setCurrentStorage(state.currentStorage ?? state.inventory.reduce((sum, item) => sum + item.weight, 0));
    setHookAttempts(state.hookAttempts || 0);
    setMaxHookAttempts(state.maxHookAttempts || 0);
    setBuoyancyOffset(state.buoyancyOffset || 0);
    setWeightDisplayOffset(state.weightDisplayOffset || 0);
    setLavaBurnMs(state.lavaBurnMs || 0); // Keep the lava warning synced with the live engine timer.
    setActiveCurse(state.activeCurse || 'none'); // Read the live curse label straight from engine state.
    setCurseTimerMs(state.curseTimerMs || 0); // Keep curse countdown UI aligned with live rotations.
    setIsSinking(engineRef.current?.getIsSinking() ?? false); // Freeze the HUD once a real sink has started.
  }, []);

  const refreshPremiumRuntime = useCallback(() => {
    setPremiumActive(isPremiumActive());
    setRunRights(readRunRights());
  }, [readRunRights]);

  const syncPremiumFromRevenueCat = useCallback(async () => {
    if (!isNativePlatform || !revenueCatService.hasConfiguredApiKeyForCurrentPlatform()) return;

    try {
      await revenueCatService.initialize();
      const status = await revenueCatService.checkAnyEntitlementStatus([
        ...REVENUECAT_PREMIUM_ENTITLEMENT_IDS,
      ]);
      const activeEntitlement = getActivePremiumEntitlement(status.customerInfo);

      setRevenueCatPremiumExpiryAt(activeEntitlement?.expirationDateMillis ?? 0);

      refreshPremiumRuntime();
    } catch (error) {
      console.warn("RevenueCat premium sync failed", error);
    }
  }, [isNativePlatform, refreshPremiumRuntime]);

  useEffect(() => {
    void syncPremiumFromRevenueCat();
  }, [syncPremiumFromRevenueCat]);

  useEffect(() => {
    void adMobService.preloadInterstitialAd();
  }, []);

  useEffect(() => {
    void adMobService.preloadRewardedAd();
  }, []);

  const hasPremiumContinueBenefits = continueOffer !== null
    && premiumActive
    && (
      runRights.fullRefill > 0
      || (continueOffer.scenario === "rod_broken" ? runRights.rodRefill > 0 : runRights.storageRefill > 0)
      || (continueOffer.scenario === "rod_broken" ? runRights.rodSaves > 0 : runRights.storageSaves > 0)
    );

  const handleRegularContinueReward = useCallback((scenario: Extract<GameOverScenario, "rod_broken" | "storage_full">) => {
    if (!engineRef.current) return false;

    return scenario === "rod_broken"
      ? (engineRef.current.grantExtraHookAndContinue(1), true)
      : engineRef.current.removeLastInventoryItemAndContinue();
  }, []);

  const showRewardedAdFailureToast = useCallback((reason: "unavailable" | "dismissed" | "error") => {
    if (reason === "dismissed") {
      toast({
        title: t("ui.ad_reward_cancelled_title", "Reward Not Granted"),
        description: t("ui.ad_reward_cancelled_desc", "Watch the full ad to receive the reward."),
      });
      return;
    }

    toast({
      title: t("ui.ad_unavailable_title", "Ad Unavailable"),
      description: t(
        "ui.ad_unavailable_desc",
        "The ad could not be shown right now. Please try again in a moment.",
      ),
      variant: "destructive",
    });
  }, []);

  const runRewardedAdFlow = useCallback(async (onReward: () => void) => {
    if (rewardedAdInFlightRef.current) {
      return false;
    }

    rewardedAdInFlightRef.current = true;
    try {
      const result = await adMobService.showRewardedAd();
      if (result !== "rewarded") {
        showRewardedAdFailureToast(result);
        return false;
      }

      onReward();
      return true;
    } finally {
      rewardedAdInFlightRef.current = false;
    }
  }, [showRewardedAdFailureToast]);

  useEffect(() => {
    setMarketRewardedAdsWatched(0);
  }, [currentLevel]);

  const showMarketRewardedAdLimitToast = useCallback(() => {
    toast({
      title: t("ui.market_ad_limit_title", "Market Ad Limit Reached"),
      description: t(
        "ui.market_ad_limit_desc",
        "You can watch up to {limit} ads in a single market. Reach the next market to refresh this limit.",
        { limit: MARKET_REWARDED_AD_LIMIT },
      ),
      variant: "destructive",
    });
  }, []);

  const runMarketRewardedAdFlow = useCallback(async (onReward: () => void) => {
    if (marketRewardedAdsWatched >= MARKET_REWARDED_AD_LIMIT) {
      showMarketRewardedAdLimitToast();
      return false;
    }

    const rewarded = await runRewardedAdFlow(onReward);
    if (!rewarded) {
      return false;
    }

    const nextWatchedCount = marketRewardedAdsWatched + 1;
    setMarketRewardedAdsWatched(nextWatchedCount);

    if (nextWatchedCount >= MARKET_REWARDED_AD_LIMIT) {
      showMarketRewardedAdLimitToast();
    }

    return true;
  }, [marketRewardedAdsWatched, runRewardedAdFlow, showMarketRewardedAdLimitToast]);

  const runEndJourneyInterstitial = useCallback(async (onAfterAd: () => void) => {
    if (interstitialAdInFlightRef.current) {
      return false;
    }

    interstitialAdInFlightRef.current = true;
    try {
      await adMobService.showInterstitialAd();
      onAfterAd();
      return true;
    } finally {
      interstitialAdInFlightRef.current = false;
    }
  }, []);

  useLayoutEffect(() => {
    if (!canvasRef.current || !bgCanvasRef.current || gameState !== "playing") return;

    const ctx = canvasRef.current.getContext("2d");
    const bgCtx = bgCanvasRef.current.getContext("2d");
    if (!ctx || !bgCtx) return;

    configureCanvasForRenderMetrics(ctx, renderMetrics);
    configureCanvasForRenderMetrics(bgCtx, renderMetrics);

    const levelConfig = LEVEL_CONFIG[currentLevel as keyof typeof LEVEL_CONFIG];
    const levelCurse = levelConfig?.curse ?? 'none';
    const shouldShowCurse = levelCurse !== 'none' && !shownCurseLevelsRef.current.has(currentLevel);
    const initialState: GameState = {
      score,
      startLevel: initialLevel,
      level: currentLevel,
      region: levelConfig?.region ?? 1,
      fuelCost: levelConfig?.fuelCost ?? 50,
      timeRemaining: levelConfig?.duration ?? 60,
      isPlaying: true,
      weather: "sunny",
      hook: {
        angle: Math.PI / 2,
        length: 0,
        state: 'idle',
        direction: 1,
        x: CANVAS_WIDTH / 2,
        y: SEA_LEVEL_Y,
        caughtEntity: null,
        caughtEntities: [],
      },
      fishes: [],
      inventory,
      upgrades,
      currentStorage,
      storageReliefWeight: 0,
      hookAttempts: currentLevel === 1 ? 3 : hookAttempts,
      maxHookAttempts: currentLevel === 1 ? 3 : maxHookAttempts,
      hookSpeedBoostMs: 0,
      fishPanicMs: 0,
      buoyancyOffset: 0,
      buoyancyOffsetMs: 0,
      weightDisplayOffset: 0,
      weightDisplayOffsetMs: 0,
      anchorSnagMs: 0,
      hookBrokenMs: 0,
      valueMultiplier: 1,
      leafBonusStacks: 0,
      candyBonusStacks: 0,
      zapShockMs: 0,
      moonSlowMs: 0,
      lavaBurnMs: 0,
      activeCurse: levelCurse,
      curseTimerMs: 0,
      boosters: activeBoosters,
      activeBooster: selectedBooster,
      anchorEffectTimerMs: 0,
      startTimerMs: 750,
      isPaused: shouldShowCurse,
      isTimeFrozen: false,
      boatX: CANVAS_WIDTH / 2 - 50,
      shakeX: 0,
      boatBob: 0,
      hookX: CANVAS_WIDTH / 2,
      hookY: SEA_LEVEL_Y,
      hookRotation: 0,
      entities: [],
      coins: score,
      currentCombo: 0
    };

    const engine = new GameEngine(ctx, bgCtx, whirlpoolImgRef.current, initialState, {
      onGameOver: (_finalScore, _finalLevel, reason, scenario) => {
        handleTriggerGameOver(reason ?? null, scenario ?? "default");
      },
      onScoreUpdate: (newScore) => setScore(newScore),
      onEarning: (amount) => {
        runStats.current.totalCoins += amount;
      },
      onLevelComplete: (level) => {
        pendingCompletedLevelRef.current = level; // Hold completion rewards until the player actually starts the next leg.
        runStats.current.maxLevel = Math.max(runStats.current.maxLevel, level);
        const state = engineRef.current?.getState();
        if (state) {
          setTimeLeft(Math.ceil(state.timeRemaining));
          setInventory([...state.inventory]);
          setScore(state.score);
          setCurrentStorage(state.currentStorage ?? state.inventory.reduce((sum, item) => sum + item.weight, 0));
          setHookAttempts(state.hookAttempts || 0);
          setMaxHookAttempts(state.maxHookAttempts || 0);
          setFuelCost(state.fuelCost || 50);

          if (state.upgrades) {
            setUpgrades(prev => ({
              ...prev,
              rodLevel: state.upgrades.rodLevel,
              boatLevel: state.upgrades.boatLevel,
              hasFuel: state.upgrades.hasFuel,
              storageCapacity: state.upgrades.storageCapacity,
              swingSpeed: state.upgrades.swingSpeed,
              castSpeed: state.upgrades.castSpeed,
              returnSpeed: state.upgrades.returnSpeed,
              hookDepth: state.upgrades.hookDepth,
              castAttempts: state.upgrades.castAttempts,
              coralProtection: state.upgrades.coralProtection,
              kelpDuration: state.upgrades.kelpDuration,
            }));
          }
        }
        setCurrentLevel(level);
        if (state) {
          // Keep the existing boosters instead of resetting them
          setActiveBoosters((prev: any) => ({ ...prev, speed: true }));
        }
        setSelectedBooster(null);

        if (level >= 100) {
          commitPendingLevelCompletion(level); // Final level has no next sail step, so commit on victory.
          setGameState("win");
          confetti({ particleCount: 160, spread: 80, origin: { y: 0.6 } });
          return;
        }

        if (level === 1) {
          if (!isTutorialCompleted()) {
            setTutorialCompleted(true);
            setShowWelcomeGift(true);
            if (engineRef.current) {
              engineRef.current.pause();
              setIsPaused(true);
            }
          }
        }

        if (isAndroidPlatform) {
          engine.stop();
          clearAndroidCanvasSurfaces();
        }
        setGameState("shop");
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      },
      onFishCaught: (fish, meta: CatchMeta) => {
        const isTutorialLevel = currentLevel <= 1;
        const discoverySourceAllowed =
          meta.source === 'normal' || meta.source === 'anchor' || meta.source === 'harpoon';
        const hasAlreadyCaught = hasTutorialCaught(fish.type);
        const showDiscoveryFlow = (targetFish: { type: FishClass; name: string }) => {
          const targetAlreadyCaught = hasTutorialCaught(targetFish.type);

          if (targetFish.type === 'env_bubbles') {
            if (!isTutorialLevel && discoverySourceAllowed && !targetAlreadyCaught) {
              markTutorialCatch(targetFish.type);
              setDiscoveryFish('bubbles');
              if (engineRef.current) {
                engineRef.current.pause();
                setIsPaused(true);
              }
            }
            return;
          }

          if (isRewardItemType(targetFish.type)) {
            if (!isTutorialLevel && discoverySourceAllowed && !targetAlreadyCaught) {
              markTutorialCatch(targetFish.type);
              itemRewardAnimation.enqueue({
                id: targetFish.type,
                name: targetFish.name,
                imageUrl: getDiscoveryImagePath(targetFish.type),
                quantity: 1,
              });
              if (engineRef.current) {
                engineRef.current.pause();
                setIsPaused(true);
              }
            }
            return;
          }

          if (
            !isTutorialLevel &&
            discoverySourceAllowed &&
            isFishDiscoveryType(targetFish.type) &&
            !targetAlreadyCaught
          ) {
            markTutorialCatch(targetFish.type);
            setDiscoveryFish(targetFish.type);
            if (engineRef.current) {
              engineRef.current.pause();
              setIsPaused(true);
            }
            return;
          }

          if (!isTutorialLevel && discoverySourceAllowed && !hasTutorialCaught(targetFish.type)) {
            markTutorialCatch(targetFish.type);
            setDiscoveryCard(targetFish.type);
            if (engineRef.current) {
              engineRef.current.pause();
              setIsPaused(true);
            }
          }
        };
        const isFirstTimeDiscoveryCandidate =
          !isTutorialLevel &&
          discoverySourceAllowed &&
          !hasAlreadyCaught;

        if (fish.type === 'king') {
          runStats.current.kingFishCount++;
        }

        if (meta.source === 'harpoon' && isFirstTimeDiscoveryCandidate) {
          if (!harpoonDiscoveryBatchRef.current.some(item => item.type === fish.type)) {
            harpoonDiscoveryBatchRef.current.push({ type: fish.type, name: fish.name });
          }
          if (harpoonDiscoveryTimerRef.current === null) {
            harpoonDiscoveryTimerRef.current = window.setTimeout(() => {
              const batch = harpoonDiscoveryBatchRef.current;
              harpoonDiscoveryBatchRef.current = [];
              harpoonDiscoveryTimerRef.current = null;
              if (batch.length === 0) return;
              const chosen = batch[Math.floor(Math.random() * batch.length)];
              showDiscoveryFlow(chosen);
            }, 0);
          }
          return;
        }

        showDiscoveryFlow(fish);
      },
      onBoosterUsed: (type: 'harpoon' | 'net' | 'tnt' | 'anchor') => {
        setActiveBoosters((prev: BoosterState) => ({
          ...prev,
          [type]: Math.max(0, Math.floor(prev[type] - 1))
        }));
        setSelectedBooster(null);
        const tutorial = engineRef.current?.getTutorialState();
        if (tutorial?.step === 'tnt_action' && type === 'tnt') {
          engineRef.current?.handleTutorialInteraction('drag_tnt_complete');
        } else if (tutorial?.step === 'net_action' && type === 'net') {
          engineRef.current?.handleTutorialInteraction('tap_sea_complete');
        }
      },
      onHookBreak: (level: number) => {
        if (initialLevel <= 1 && level <= 10) {
          runHadHookBreakBeforeLevel10Ref.current = true;
        }
      }
    }, {
      isAndroidPlatform,
    });

    engine.start();
    engineRef.current = engine;

    pendingCurseRef.current = shouldShowCurse ? levelCurse : null;
    if (shouldShowCurse) {
      shownCurseLevelsRef.current.add(currentLevel);
      engine.pause();
      setIsPaused(true);
      setCurseCard(levelCurse);
    }

    const uiSync = setInterval(() => {
      const state = engineRef.current?.getState();
      if (state) {
        setTimeLeft(Math.ceil(state.timeRemaining));
        setInventory([...state.inventory]);
        setScore(state.score);
        setCurrentStorage(state.currentStorage ?? state.inventory.reduce((sum, item) => sum + item.weight, 0));
        setBuoyancyOffset(state.buoyancyOffset || 0);
        setWeightDisplayOffset(state.weightDisplayOffset || 0);
        setLavaBurnMs(state.lavaBurnMs || 0); // Reflect live lava burn warnings in the HUD.
        setAnchorEffectTimer(state.anchorEffectTimerMs || 0);
        setHookAttempts(state.hookAttempts || 0);
        setMaxHookAttempts(state.maxHookAttempts || 0);
        setActiveCurse(state.activeCurse || 'none');
        setCurseTimerMs(state.curseTimerMs || 0);
        setIsPaused(state.isPaused || false);
        setIsSinking(engineRef.current?.getIsSinking() ?? false); // Read the non-recoverable sink state straight from the engine.

        const perf = engineRef.current?.getPerfStats();
        if (perf?.enabled) {
          setPerfStats({ ...perf });
        }

        if (state.upgrades) {
          setUpgrades(prev => ({
            ...prev,
            rodLevel: state.upgrades.rodLevel,
            boatLevel: state.upgrades.boatLevel,
            hasFuel: state.upgrades.hasFuel,
            storageCapacity: state.upgrades.storageCapacity,
            swingSpeed: state.upgrades.swingSpeed,
            castSpeed: state.upgrades.castSpeed,
            returnSpeed: state.upgrades.returnSpeed,
            hookDepth: state.upgrades.hookDepth,
            castAttempts: state.upgrades.castAttempts,
            coralProtection: state.upgrades.coralProtection,
            kelpDuration: state.upgrades.kelpDuration,
          }));
        }
        const tutorial = engineRef.current?.getTutorialState();
        setTutorialState(tutorial ? { ...tutorial } : null);
        const hook = engineRef.current?.getState().hook;
        if (hook?.state === 'tnt_aiming' && hook.targetX !== undefined && hook.targetY !== undefined) {
          setTntAim({ x: hook.targetX, y: hook.targetY });
        } else {
          setTntAim(null);
        }
      }
    }, 200);

    return () => {
      engine.stop();
      clearInterval(uiSync);
    };
  }, [clearAndroidCanvasSurfaces, currentLevel, gameState, initialLevel, isAndroidPlatform]);

  useLayoutEffect(() => {
    if (!isAndroidPlatform) return;

    if (gameState === "shop") {
      engineRef.current?.stop();
      clearAndroidCanvasSurfaces();
      return;
    }

    if (gameState !== "playing" && whirlpoolImgRef.current) {
      whirlpoolImgRef.current.style.display = "none";
    }
  }, [clearAndroidCanvasSurfaces, gameState, isAndroidPlatform]);

  const restoreCanvasAfterNativeResume = useCallback((reason: string) => {
    const ctx = canvasRef.current?.getContext("2d");
    const bgCtx = bgCanvasRef.current?.getContext("2d");
    if (!ctx || !bgCtx) {
      console.debug("[Game] canvas restore skipped", { reason, hasMain: Boolean(ctx), hasBackground: Boolean(bgCtx) });
      return;
    }

    configureCanvasForRenderMetrics(ctx, renderMetrics);
    configureCanvasForRenderMetrics(bgCtx, renderMetrics);
    console.debug("[Game] canvas restore requested", { reason, level: engineRef.current?.getState().level ?? currentLevel });
    engineRef.current?.restoreCanvasContexts(ctx, bgCtx, reason);
  }, [currentLevel, renderMetrics]);

  useEffect(() => {
    if (!isAndroidPlatform) return;

    const mainCanvas = canvasRef.current;
    const backgroundCanvas = bgCanvasRef.current;
    if (!mainCanvas || !backgroundCanvas) return;

    const handleContextLost = (surface: 'main' | 'background', eventName: string) => (event: Event) => {
      if (typeof (event as Event).preventDefault === "function") {
        event.preventDefault();
      }
      console.debug("[Game] canvas context lost", { surface, eventName });
      engineRef.current?.handleCanvasContextLost(surface, eventName);
    };

    const handleContextRestored = (surface: 'main' | 'background', eventName: string) => () => {
      console.debug("[Game] canvas context restored", { surface, eventName });
      restoreCanvasAfterNativeResume(`${eventName}:${surface}`);
    };

    const mainContextLost = handleContextLost('main', 'contextlost');
    const mainContextRestored = handleContextRestored('main', 'contextrestored');
    const mainWebglLost = handleContextLost('main', 'webglcontextlost');
    const mainWebglRestored = handleContextRestored('main', 'webglcontextrestored');
    const backgroundContextLost = handleContextLost('background', 'contextlost');
    const backgroundContextRestored = handleContextRestored('background', 'contextrestored');
    const backgroundWebglLost = handleContextLost('background', 'webglcontextlost');
    const backgroundWebglRestored = handleContextRestored('background', 'webglcontextrestored');

    mainCanvas.addEventListener('contextlost', mainContextLost);
    mainCanvas.addEventListener('contextrestored', mainContextRestored);
    mainCanvas.addEventListener('webglcontextlost', mainWebglLost);
    mainCanvas.addEventListener('webglcontextrestored', mainWebglRestored);
    backgroundCanvas.addEventListener('contextlost', backgroundContextLost);
    backgroundCanvas.addEventListener('contextrestored', backgroundContextRestored);
    backgroundCanvas.addEventListener('webglcontextlost', backgroundWebglLost);
    backgroundCanvas.addEventListener('webglcontextrestored', backgroundWebglRestored);

    return () => {
      mainCanvas.removeEventListener('contextlost', mainContextLost);
      mainCanvas.removeEventListener('contextrestored', mainContextRestored);
      mainCanvas.removeEventListener('webglcontextlost', mainWebglLost);
      mainCanvas.removeEventListener('webglcontextrestored', mainWebglRestored);
      backgroundCanvas.removeEventListener('contextlost', backgroundContextLost);
      backgroundCanvas.removeEventListener('contextrestored', backgroundContextRestored);
      backgroundCanvas.removeEventListener('webglcontextlost', backgroundWebglLost);
      backgroundCanvas.removeEventListener('webglcontextrestored', backgroundWebglRestored);
    };
  }, [isAndroidPlatform, restoreCanvasAfterNativeResume]);

  useEffect(() => {
    if (!isAndroidPlatform) return;

    let isDisposed = false;
    let resumeFrame: number | null = null;
    let listenerHandle: { remove: () => Promise<void> } | null = null;

    CapacitorApp.addListener('appStateChange', ({ isActive }: AppStateChangeEvent) => {
      console.debug("[Game] appStateChange", { isActive, gameState, hasEngine: Boolean(engineRef.current) });
      if (!isActive) {
        engineRef.current?.handleAppStateChange(false, 'capacitor_app_inactive');
        return;
      }

      if (resumeFrame !== null) {
        cancelAnimationFrame(resumeFrame);
      }

      resumeFrame = requestAnimationFrame(() => {
        resumeFrame = null;
        if (isDisposed) return;
        restoreCanvasAfterNativeResume('capacitor_app_active');
      });
    }).then((handle: { remove: () => Promise<void> }) => {
      if (isDisposed) {
        void handle.remove();
        return;
      }
      listenerHandle = handle;
    });

    return () => {
      isDisposed = true;
      if (resumeFrame !== null) {
        cancelAnimationFrame(resumeFrame);
      }
      if (listenerHandle) {
        void listenerHandle.remove();
      }
    };
  }, [gameState, isAndroidPlatform, restoreCanvasAfterNativeResume]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.getState().activeBooster = selectedBooster;
    }
  }, [selectedBooster]);

  const tutorialAction = tutorialState?.allowedAction ?? null;
  const tutorialFrozen = Boolean(tutorialState?.isFrozen);
  const isTntAction = tutorialState?.step === 'tnt_action';
  const isHarpoonAction = tutorialState?.step === 'harpoon_action';
  const allowPointerDown = !tutorialFrozen || tutorialAction === 'drag_tnt' || tutorialAction === 'tap_sea' || tutorialAction === 'aim_harpoon' || tutorialAction === 'tap_anywhere';
  const allowPointerMove = !tutorialFrozen || tutorialAction === 'drag_tnt' || tutorialAction === 'aim_harpoon';
  const overlayBlocksInput = tutorialFrozen && (tutorialAction === 'tap_tnt' || tutorialAction === 'tap_net' || tutorialAction === 'tap_harpoon' || tutorialAction === 'tap_anchor' || tutorialAction === 'tap_anywhere');
  const overlayOpacity = tutorialState?.overlayOpacity ?? 0.75;
  const isLevel2Tutorial = currentLevel === 2 && tutorialFrozen;
  const tntGridSize = 240;

  const tutorialTarget = (() => {
    if (!tutorialState?.targetFishIds.length) return null;
    const engine = engineRef.current;
    if (!engine) return null;
    const targets = engine.getState().fishes.filter(fish => tutorialState.targetFishIds.includes(fish.id));
    if (targets.length === 0) return null;
    const sum = targets.reduce((acc, fish) => ({ x: acc.x + fish.x, y: acc.y + fish.y }), { x: 0, y: 0 });
    const centerX = sum.x / targets.length;
    const centerY = sum.y / targets.length;
    const radius = Math.max(40, ...targets.map(fish => Math.hypot(fish.x - centerX, fish.y - centerY) + fish.radius));
    return { centerX, centerY, radius, type: targets[0].type };
  })();

  const clampTntCenter = (center: { x: number; y: number }) => {
    const half = tntGridSize / 2;
    const minX = half;
    const maxX = CANVAS_WIDTH - half;
    const minY = SEA_LEVEL_Y + half;
    const maxY = CANVAS_HEIGHT - half;
    return {
      x: Math.min(maxX, Math.max(minX, center.x)),
      y: Math.min(maxY, Math.max(minY, center.y))
    };
  };

  const tntCenter = (() => {
    if (!tutorialTarget) return null;
    return clampTntCenter({ x: tutorialTarget.centerX, y: tutorialTarget.centerY });
  })();

  const tntPreviewCenter = (() => {
    if (!isTntAction || tutorialAction !== 'drag_tnt' || !isPointerDown || !tntAim) return null;
    return clampTntCenter(tntAim);
  })();

  const spotlightFish = (() => {
    if (!tutorialFrozen || tutorialState?.spotlightTarget !== 'target_fish' || isTntAction) return null;
    const engine = engineRef.current;
    const rect = playAreaRef.current?.getBoundingClientRect();
    if (!engine || !rect || !tutorialTarget) return null;
    const scaleX = rect.width / CANVAS_WIDTH;
    const scaleY = rect.height / CANVAS_HEIGHT;
    const radius = Math.max(60, tutorialTarget.radius * Math.max(scaleX, scaleY) + 30);
    return {
      x: tutorialTarget.centerX * scaleX,
      y: tutorialTarget.centerY * scaleY,
      radius
    };
  })();

  const harpoonGuide = (() => {
    if (!tutorialFrozen || tutorialState?.step !== 'harpoon_action') return null;
    const engine = engineRef.current;
    const rect = playAreaRef.current?.getBoundingClientRect();
    if (!engine || !rect || !tutorialTarget) return null;
    const pivot = engine.getHookPivotPositionOnCanvas();
    const scaleX = rect.width / CANVAS_WIDTH;
    const scaleY = rect.height / CANVAS_HEIGHT;
    const startX = pivot.x * scaleX;
    const startY = pivot.y * scaleY;
    const endX = tutorialTarget.centerX * scaleX;
    const endY = tutorialTarget.centerY * scaleY;
    const length = Math.hypot(endX - startX, endY - startY);
    const angle = Math.atan2(endY - startY, endX - startX);
    return { startX, startY, length, angle };
  })();

  const overlayBackground = tutorialFrozen && !isHarpoonAction && !isTntAction && tutorialAction !== 'tap_sea'
    ? spotlightFish
      ? `radial-gradient(circle ${spotlightFish.radius}px at ${spotlightFish.x}px ${spotlightFish.y}px, rgba(0,0,0,0) 0, rgba(0,0,0,0) ${spotlightFish.radius}px, rgba(0,0,0,${overlayOpacity}) ${spotlightFish.radius + 40}px)`
      : (tutorialState?.spotlightTarget === 'character'
        ? `radial-gradient(circle 120px at 50% ${SEA_LEVEL_Y}px, rgba(0,0,0,0) 0, rgba(0,0,0,0) 80px, rgba(0,10,30,${overlayOpacity}) 120px)`
        : (isLevel2Tutorial ? `rgba(0,10,30,${overlayOpacity})` : `rgba(0,0,0,${overlayOpacity})`))
    : undefined;
  const blurOverlayEnabled = Boolean(overlayBackground) && !isAndroidPlatform;
  const spotlightMask = (() => {
    if (!tutorialFrozen) return undefined;
    if (tutorialState?.spotlightTarget === 'character') {
      return `radial-gradient(circle 120px at 50% ${SEA_LEVEL_Y}px, transparent 80px, black 120px)`;
    }
    if (spotlightFish) {
      return `radial-gradient(circle ${spotlightFish.radius}px at ${spotlightFish.x}px ${spotlightFish.y}px, transparent 0px, transparent ${spotlightFish.radius}px, black ${spotlightFish.radius + 40}px)`;
    }
    return undefined;
  })();

  const boosterItems = [
    { id: 'harpoon', imageSrc: '/assets/boosters/harpoon.png', label: t('common.harpoon', 'Harpoon'), count: activeBoosters.harpoon },
    { id: 'net', imageSrc: '/assets/boosters/net.png', label: t('common.net', 'Net'), count: activeBoosters.net },
    { id: 'tnt', imageSrc: '/assets/boosters/tnt.png', label: t('common.tnt', 'TNT'), count: activeBoosters.tnt },
    { id: 'anchor', imageSrc: '/assets/boosters/the_anchor.png', label: t('common.anchor_booster', 'Anchor'), count: activeBoosters.anchor },
  ];
  const tutorialBoosterId = tutorialFrozen && tutorialState?.spotlightTarget?.endsWith('_btn')
    ? tutorialState.spotlightTarget.replace('_btn', '')
    : null;
  const isTutorialActive = Boolean(tutorialState && tutorialState.step !== 'completed');
  const visibleBoosters = isTutorialActive
    ? (tutorialBoosterId ? boosterItems.filter(item => item.id === tutorialBoosterId) : [])
    : boosterItems;
  const tutorialPanelBackdropClass = isAndroidPlatform ? '' : 'backdrop-blur-md';
  const tutorialOverlayBackdropClass = isAndroidPlatform ? '' : 'backdrop-blur-sm';

  useEffect(() => {
    if (tutorialState?.step !== 'tnt_action') return;
    if (!tntCenter) return;
    engineRef.current?.setTutorialTntAim(tntCenter.x, tntCenter.y);
  }, [tutorialState?.step, tutorialState?.targetFishIds.join(','), tntCenter?.x, tntCenter?.y]);

  useEffect(() => {
    if (tutorialState?.step === 'net_action') {
      setSelectedBooster('net');
      if (engineRef.current) {
        engineRef.current.getState().activeBooster = 'net';
      }
    }
    if (tutorialState?.step === 'harpoon_action') {
      setSelectedBooster('harpoon');
      if (engineRef.current) {
        engineRef.current.getState().activeBooster = 'harpoon';
      }
    }
  }, [tutorialState?.step]);

  const handleBoosterClick = (booster: { id: string; count: number }) => {
    AudioManager.getInstance().playSfx('click');
    // End-of-level protection: No boosters in final second
    if (timeLeft <= 1) return;

    const tutorial = engineRef.current?.getTutorialState();
    if (isTutorialActive) {
      const allowedMap: Record<string, string> = {
        tap_tnt: 'tnt',
        tap_net: 'net',
        tap_harpoon: 'harpoon',
        tap_anchor: 'anchor'
      };
      const allowedBooster = tutorialAction ? allowedMap[tutorialAction] : null;
      if (allowedBooster !== booster.id) return;
    }
    if (tutorial?.isFrozen) {
      const allowed = tutorial.allowedAction;
      const isAllowed = (booster.id === 'tnt' && allowed === 'tap_tnt')
        || (booster.id === 'net' && allowed === 'tap_net')
        || (booster.id === 'harpoon' && allowed === 'tap_harpoon')
        || (booster.id === 'anchor' && allowed === 'tap_anchor');
      if (!isAllowed) return;
      if (allowed) {
        engineRef.current?.handleTutorialInteraction(allowed);
      }
      if (allowed === 'tap_anchor') return;
    }

    if (booster.count <= 0) {
      setPurchaseBoosterType(booster.id as BoosterType);
      setPurchaseModalOpen(true);
      if (engineRef.current) {
        engineRef.current.pause();
        setIsPaused(true);
      }
    } else {
      if (booster.id === 'anchor') {
        if (engineRef.current) {
          engineRef.current.activateAnchor();
        }
      } else {
        setSelectedBooster(prev => prev === booster.id ? null : booster.id as any);
      }
    }
  };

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

  const grantPermanentDoubloons = (amount: number) => {
    const next = getPermanentCoins() + Math.max(0, Math.floor(amount));
    setPermanentCoins(next);
    return next;
  };

  const handlePurchase = async (pkg: PurchasePackage): Promise<boolean> => {
    if (!purchaseBoosterType) return false;
    if (!isNativePlatform) return false;

    const offeringId = getRevenueCatBoosterOfferingId(purchaseBoosterType, pkg);
    if (!offeringId) return false;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return false;

      const transactionId = result.transaction.transactionIdentifier;
      const shouldGrant = !hasProcessedRevenueCatTransaction(transactionId);

      if (shouldGrant) {
        setActiveBoosters((prev: any) => {
          const next = { ...prev };
          if (pkg.type === 'all') {
            next.harpoon = Math.max(0, Math.floor((next.harpoon || 0) + pkg.amount));
            next.net = Math.max(0, Math.floor((next.net || 0) + pkg.amount));
            next.tnt = Math.max(0, Math.floor((next.tnt || 0) + pkg.amount));
            next.anchor = Math.max(0, Math.floor((next.anchor || 0) + pkg.amount));
          } else if (purchaseBoosterType) {
            next[purchaseBoosterType] = Math.max(0, Math.floor((next[purchaseBoosterType] || 0) + pkg.amount));
          }
          localStorage.setItem('global_boosters', JSON.stringify(next));
          if (engineRef.current) {
            engineRef.current.getState().boosters = { ...next };
          }

          return next;
        });
        markRevenueCatTransactionProcessed(transactionId);
      }

      return true;
    } catch (error) {
      console.error("Booster purchase failed", error);
      toast({
        title: t("ui.purchase_failed", "Purchase Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: 'destructive',
      });
      return false;
    }
  };

  const handleSellAll = () => {
    AudioManager.getInstance().playSfx('click');
    const totalValue = inventory.reduce((sum, item) => {
      return sum + applyMarketSellValue(item.value);
    }, 0);
    const totalTransferBase = inventory.reduce((sum, item) => {
      const baseValue = item.transferValue ?? item.value;
      const value = isReverseMarket ? Math.round(baseValue * 0.5) : baseValue;
      return sum + value;
    }, 0);

    setInventory([]);
    setCurrentStorage(0);
    setBuoyancyOffset(0);
    setWeightDisplayOffset(0);

    if (engineRef.current) {
      const engineState = engineRef.current.getState();
      engineState.inventory = [];
      engineState.buoyancyOffset = 0;
      engineState.weightDisplayOffset = 0;
      engineRef.current.earnCoins(totalValue, totalTransferBase);
      engineRef.current.recalculateStorage();
    }

    if (showMarketTutorial && marketTutorialStep === 'sell') {
      setMarketTutorialStep('fuel');
    }
  };

  const handleClaimGift = () => {
    setActiveBoosters(prev => {
      const next = {
        ...prev,
        harpoon: Math.max(0, Math.floor((prev.harpoon || 0) + 2)),
        net: Math.max(0, Math.floor((prev.net || 0) + 2)),
        tnt: Math.max(0, Math.floor((prev.tnt || 0) + 2)),
        anchor: Math.max(0, Math.floor((prev.anchor || 0) + 2))
      };
      localStorage.setItem('global_boosters', JSON.stringify(next));
      if (engineRef.current) {
        engineRef.current.getState().boosters = { ...next };
        engineRef.current.resume();
        setIsPaused(false);
      }
      return next;
    });
    setShowWelcomeGift(false);
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.6 } });

    // Start market tutorial if not completed
    const marketDone = localStorage.getItem('market_tutorial_v10') === 'true';
    if (!marketDone) {
      setMarketTutorialStep('sell');
      setShowMarketTutorial(true);
    }
  };

  const buyFuel = () => {
    AudioManager.getInstance().playSfx('click');
    if (upgrades.hasFuel) return;
    const effectiveCost = currentLevel === 1 ? score : currentFuelCost;
    if (score < effectiveCost) {
      setShowFuelModal(true);
      return;
    }

    setScore(prev => prev - effectiveCost);
    setUpgrades(prev => ({ ...prev, hasFuel: true }));

    if (engineRef.current) {
      engineRef.current.getState().score -= effectiveCost;
      engineRef.current.getState().upgrades.hasFuel = true;
    }

    if (showMarketTutorial && marketTutorialStep === 'fuel') {
      setMarketTutorialStep('pass');
    }
  };

  const buyMultiplier = (
    activeCurse === 'reverse_market' ||
    activeCurse === 'final_3'
  ) ? 1.5 : 1.0; // Reverse market now makes every buy-side service more expensive too.
  const currentFuelCost = currentLevel === 1 ? 0 : Math.ceil(fuelCost * buyMultiplier); // Show and charge the inflated fuel price consistently.
  const repairCost = Math.ceil(Math.max(55, Math.round(fuelCost * 0.50)) * buyMultiplier); // Apply the same curse premium to rod repairs.
  const adReward = Math.max(50, Math.round(currentFuelCost * 0.25));
  const remainingMarketRewardedAds = Math.max(0, MARKET_REWARDED_AD_LIMIT - marketRewardedAdsWatched);

  const repairHook = (amount: number) => {
    AudioManager.getInstance().playSfx('click');
    if (hookAttempts >= maxHookAttempts) return;
    if (score < repairCost) {
      setShowRepairModal(true);
      return;
    }

    const newAttempts = Math.min(maxHookAttempts, hookAttempts + amount);
    setScore(prev => prev - repairCost);
    setHookAttempts(newAttempts);

    if (engineRef.current) {
      engineRef.current.getState().score -= repairCost;
      engineRef.current.getState().hookAttempts = newAttempts;
    }
  };

  const applyWatchAdReward = () => {
    setScore(prev => prev + adReward);
    if (engineRef.current) {
      engineRef.current.getState().score += adReward;
    }
  };

  const handleNextLevel = useCallback(() => {
    AudioManager.getInstance().playSfx('click');
    if (!upgrades.hasFuel) return;
    const completedLevelToCommit = pendingCompletedLevelRef.current;

    if (showMarketTutorial && marketTutorialStep === 'continue') {
      setMarketTutorialStep('completed');
      setShowMarketTutorial(false);
      localStorage.setItem('market_tutorial_v10', 'true');
    }

    if (currentLevel >= 100) return;
    commitPendingLevelCompletion(completedLevelToCommit ?? undefined);
    setCurrentLevel(prev => {
      const nextLevel = prev + 1;
      const config = LEVEL_CONFIG[nextLevel as keyof typeof LEVEL_CONFIG];
      setFuelCost(config?.fuelCost ?? 50);
      return nextLevel;
    });
    setUpgrades(prev => ({ ...prev, hasFuel: false }));
    setGameState("playing");
  }, [commitPendingLevelCompletion, currentLevel, marketTutorialStep, showMarketTutorial, upgrades.hasFuel]);

  const formatTime = (seconds: number) => {
    const s = Math.max(0, seconds);
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const baseWeight = currentStorage || 0;
  const isReverseWeight = activeCurse === 'reverse_weight';
  const kingDisplayOffset = activeVehicleId === 't7' && inventory.some(item => item.type === 'king') ? -5 : 0;
  const displayWeight = Math.max(0, baseWeight + weightDisplayOffset + kingDisplayOffset);

  // 'ters_agirlik' curse: gauge turns reverse (%0=full, %100=empty)
  const rawStorageRatio = (displayWeight / upgrades.storageCapacity) || 0;
  const storageRatio = isReverseWeight ? (1 - rawStorageRatio) : rawStorageRatio;
  const storagePercent = Math.min(100, storageRatio * 100);
  const storageBarStyle = {
    width: `${storagePercent}%`,
    transition: isSinking ? 'none' : 'width 0.3s ease',
  }; // Stop width easing once a real sink has begun.

  const storageColor = rawStorageRatio >= 0.96 ? 'bg-red-500' :
    rawStorageRatio >= 0.81 ? 'bg-orange-500' :
      rawStorageRatio >= 0.61 ? 'bg-yellow-400' : 'bg-green-500';

  // Storage Warning Logic
  const fillPercentage = rawStorageRatio * 100;
  let storageWarningStatus: 'normal' | 'almost_full' | 'sinking' = 'normal';
  if (fillPercentage > 100) {
    storageWarningStatus = 'sinking';
  } else if (fillPercentage >= 90) {
    storageWarningStatus = 'almost_full';
  }

  useEffect(() => {
    const prev = lastStorageWarningStatusRef.current;
    if (storageWarningStatus === 'sinking' && prev !== 'sinking') {
      vibrateLong();
    }
    if (storageWarningStatus === 'almost_full' && prev !== 'almost_full') {
      AudioManager.getInstance().playSfx('storage_alarm');
    }
    lastStorageWarningStatusRef.current = storageWarningStatus;
  }, [storageWarningStatus]);

  const resolveInventoryImage = (type: FishClass) => {
    const envMap: Record<string, string> = {
      coral: 'coral.png',
      sea_kelp: 'sea_kelp.png',
      sea_kelp_horizontal: 'sea_kelp.png',
      sea_rock: 'sea_rock.png',
      sea_rock_large: 'sea_rock.png',
      gold_doubloon: 'gold_doubloon.png',
      whirlpool: 'whirlpool.png',
      sunken_boat: 'sunken_boat.png',
      shark_skeleton: 'shark_skeleton.png',
      anchor: 'anchor.png',
      shell: 'shell.png',
    };
    if (envMap[type]) return `/assets/environment/${envMap[type]}`;
    return `/assets/fish/${type}_fish.png`;
  };

  const isReverseMarket = activeCurse === 'reverse_market' || activeCurse === 'final_3';
  const replaySellBonusMultiplier = (() => {
    const startGameLevel = initialLevel - 1;
    if (startGameLevel <= 10) return 1.0;
    if (startGameLevel % 5 === 0) return 1.0;
    if (currentLevel === initialLevel) return 1.2;
    if (currentLevel === initialLevel + 1) return 1.1;
    return 1.0;
  })();
  const applyMarketSellValue = (value: number) => {
    const adjustedForCurse = isReverseMarket ? Math.round(value * 0.5) : value;
    return Math.round(adjustedForCurse * replaySellBonusMultiplier);
  };
  const groupedInventory = inventory
    .filter(item => item.type !== 'env_bubbles')
    .reduce((acc, item) => {
      const existing = acc.find(i => i.type === item.type);
      if (existing) {
        existing.count++;
        existing.totalValue += applyMarketSellValue(item.value);
      } else {
        acc.push({
          id: item.id,
          type: item.type,
          name: item.name,
          count: 1,
          totalValue: applyMarketSellValue(item.value)
        });
      }
      return acc;
    }, [] as { id: string, type: FishClass, name: string, count: number, totalValue: number }[]);

  const gameViewportPaddingStyle = isNativeTablet
    ? {
        paddingTop: "max(18px, calc(env(safe-area-inset-top, 0px) + 18px))",
        paddingRight: "max(18px, calc(env(safe-area-inset-right, 0px) + 18px))",
        paddingBottom: "max(18px, calc(env(safe-area-inset-bottom, 0px) + 18px))",
        paddingLeft: "max(18px, calc(env(safe-area-inset-left, 0px) + 18px))",
      }
    : {
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
      };
  const topHudClass = isAndroidPlatform
    ? `absolute top-0 left-0 right-0 p-4 pt-safe flex justify-between items-start pointer-events-none px-safe ${
        isLevel2Tutorial && (tutorialState?.spotlightTarget === 'storage_panel' || tutorialState?.spotlightTarget === 'hook_panel')
          ? 'z-50'
          : 'z-10'
      }`
    : `absolute top-0 left-0 right-0 p-4 pt-safe flex justify-between items-start pointer-events-none px-safe transition-all ${
        isLevel2Tutorial && (tutorialState?.spotlightTarget === 'storage_panel' || tutorialState?.spotlightTarget === 'hook_panel')
          ? 'z-50'
          : 'z-10'
      }`;
  const hudPauseButtonClass = isAndroidPlatform
    ? "bg-slate-950/88 border border-slate-100/15 rounded-xl p-2 shadow-[0_8px_18px_rgba(2,12,27,0.45)] shrink-0"
    : "bg-white/90 backdrop-blur-sm border-2 border-white rounded-xl p-2 shadow-md hover:scale-105 transition-transform active:scale-95 shrink-0";
  const hudStatPanelClass = isAndroidPlatform
    ? "border border-slate-100/15 rounded-xl p-2 shadow-[0_10px_22px_rgba(2,12,27,0.45)] bg-slate-950/84 text-slate-100"
    : "bg-white/90 backdrop-blur-sm border-2 border-white rounded-xl p-2 shadow-md";
  const marketOverlayClass = isAndroidPlatform
    ? "absolute inset-0 z-20 p-3 flex flex-col gap-2 overflow-y-auto hide-scrollbar bg-gradient-to-b from-sky-100 via-sky-50 to-slate-50"
    : "absolute inset-0 z-20 p-3 flex flex-col gap-2 overflow-y-auto hide-scrollbar bg-gradient-to-b from-sky-50/50 to-white/95 backdrop-blur-xl animate-in fade-in duration-500";
  const marketHomeButtonClass = isAndroidPlatform
    ? "absolute left-0 top-1 w-10 h-10 rounded-xl text-slate-600 border border-slate-200 bg-white shadow-sm active:translate-y-0.5 flex items-center justify-center"
    : "absolute left-0 top-1 w-10 h-10 bg-white/60 backdrop-blur-sm rounded-xl text-slate-500 hover:text-blue-600 transition-all border-b-2 border-slate-200 active:translate-y-0.5 active:border-b-0 flex items-center justify-center";
  const marketEmptyStateClass = isAndroidPlatform
    ? "w-full text-center py-4 text-[11px] font-bold text-slate-500 italic bg-white rounded-xl border border-dashed border-slate-200"
    : "w-full text-center py-4 text-[11px] font-bold text-slate-400 italic bg-white/20 rounded-xl border border-dashed border-white/60";
  const marketInventoryCardClass = isAndroidPlatform
    ? "flex-shrink-0 w-24 bg-white rounded-xl p-2 flex flex-col items-center shadow-sm border border-slate-200"
    : "flex-shrink-0 w-24 bg-white/50 rounded-xl p-2 flex flex-col items-center shadow-sm border border-white";
  const pauseOverlayClass = isAndroidPlatform
    ? "absolute inset-0 bg-slate-950/72 z-[100] flex items-center justify-center px-5"
    : "absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center animate-in fade-in duration-300 px-5";
  const pauseCardClass = isAndroidPlatform
    ? "bg-slate-50 rounded-[32px] w-full max-w-sm p-6 shadow-2xl flex flex-col gap-4 border border-slate-200 items-center"
    : "bg-white rounded-[32px] w-full max-w-sm p-6 shadow-2xl flex flex-col gap-4 border-4 border-white items-center";
  const hideCanvasUnderAndroidShop = isAndroidPlatform && gameState === "shop";

  const togglePause = () => {
    AudioManager.getInstance().playSfx('click');
    if (engineRef.current) {
      if (isPaused) {
        engineRef.current.resume();
      } else {
        engineRef.current.pause();
      }
      setIsPaused(!isPaused);
    }
  };

  return (
    <div className="relative w-full h-screen bg-slate-900 flex items-center justify-center overflow-hidden"
      style={gameViewportPaddingStyle}>
      <div
        ref={playAreaRef}
        className={`relative isolate bg-[#04111D] shadow-2xl overflow-hidden ${
          isNativeTablet
            ? "w-full h-full max-w-none max-h-none rounded-[28px] border border-white/10"
            : "w-full h-full max-w-[450px] max-h-[800px] md:rounded-[32px] md:border-8 md:border-slate-800"
        }`}
      >
        <canvas
          ref={bgCanvasRef}
          width={renderMetrics.canvasWidth}
          height={renderMetrics.canvasHeight}
          className="absolute inset-0 w-full h-full block"
          style={{
            zIndex: 0,
            display: hideCanvasUnderAndroidShop ? 'none' : 'block',
            transform: 'translateZ(0)',
            WebkitTransform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
            willChange: 'transform',
          }}
        />
        <canvas
          ref={canvasRef}
          width={renderMetrics.canvasWidth}
          height={renderMetrics.canvasHeight}
          onPointerDown={(e) => {
            setIsPointerDown(true);
            setTntDragged(false);
            if (tutorialFrozen && tutorialState?.step === 'anchor_action' && tutorialAction === 'tap_sea') {
              engineRef.current?.activateAnchor();
              engineRef.current?.handleTutorialInteraction('tap_sea_complete');
              return;
            }
            if (!allowPointerDown) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
            const y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;

            if (engineRef.current) {
              const clickedType = engineRef.current.getCaughtItemAt(x, y);
              if (clickedType) {
                setDiscoveryCard(clickedType);
                engineRef.current.pause();
                setIsPaused(true);
                return;
              }
            }

            if (isTntAction && tutorialAction === 'drag_tnt') {
              setTntAim({ x, y });
              setTntDragStart({ x, y });
            }
            engineRef.current?.handlePointerDown(x, y);
          }}
          onPointerMove={(e) => {
            if (!allowPointerMove) return;
            if (isTntAction && tutorialAction === 'drag_tnt' && !isPointerDown) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
            const y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
            if (isTntAction && tutorialAction === 'drag_tnt') {
              if (tntDragStart) {
                const dist = Math.hypot(x - tntDragStart.x, y - tntDragStart.y);
                if (dist > 6) {
                  setTntDragged(true);
                }
              }
              setTntAim({ x, y });
            }
            engineRef.current?.handlePointerMove(x, y);
          }}
          onPointerUp={(e) => {
            setIsPointerDown(false);
            setTntDragStart(null);
            if (isTntAction && tutorialAction === 'drag_tnt' && !tntDragged) return;
            if (!allowPointerDown) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
            const y = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
            engineRef.current?.handlePointerUp(x, y);
          }}
          className="absolute inset-0 w-full h-full block touch-none"
          style={{
            zIndex: 2,
            display: hideCanvasUnderAndroidShop ? 'none' : 'block',
            pointerEvents: gameState === "playing" && allowPointerDown ? 'auto' : 'none',
            transform: 'translateZ(0)',
            WebkitTransform: 'translateZ(0)',
            backfaceVisibility: 'hidden',
            willChange: 'transform',
          }}
        />
        <img
          ref={whirlpoolImgRef}
          src="/assets/environment/whirlpool.png"
          alt=""
          style={{
            position: 'absolute',
            display: 'none',
            width: '110px',
            height: '110px',
            transformOrigin: 'center center',
            pointerEvents: 'none',
            zIndex: 2,
            willChange: 'transform',
          }}
        />
        {/* Playable Area */}
        {gameState === "playing" && (
          <>
            {/* Storage Warning Overlay */}
      {storageWarningStatus !== 'normal' && (
        <div className="storage-warning-container">
          {storageWarningStatus === 'almost_full' ? (
            <div className="storage-warning-almost-full">
              {t('game.hud.storage_almost_full', 'STORAGE ALMOST FULL! ⚠️')}
            </div>
          ) : (
            <div className="storage-warning-sinking font-display">
              {t('game.hud.boat_sinking', 'BOAT SINKING! STORAGE FULL! 🚨')}
            </div>
          )}
        </div>
      )}

            {storageWarningStatus === 'almost_full' && <div className="storage-edge-alert" />}

            <div className={topHudClass}>
              <div className="flex items-center gap-2 pointer-events-auto">
                {currentLevel !== 1 && (
                  <div className={`border-2 border-white rounded-xl px-2 py-1.5 shadow-md flex items-center gap-1.5 shrink-0 ${anchorEffectTimer > 0 ? 'bg-green-500 animate-pulse' : 'bg-[#99E5FF]'}`}>
                    <Clock className={`w-4 h-4 text-white ${anchorEffectTimer > 0 ? 'fill-green-700' : 'fill-[#FFB347]'}`} />
                    <span className="text-lg font-display font-bold text-white whitespace-nowrap">
                      {anchorEffectTimer > 0
                        ? formatTime(Math.ceil(anchorEffectTimer / 1000))
                        : formatTime(timeLeft)}
                    </span>
                  </div>
                )}
                <button
                  onClick={togglePause}
                  className={hudPauseButtonClass}
                >
                  <Pause className={`w-5 h-5 ${isAndroidPlatform ? 'text-slate-100 fill-slate-100' : 'text-slate-600 fill-slate-600'}`} />
                </button>
              </div>

              {currentLevel !== 1 && (
                <div className="flex flex-col gap-2 items-end">
                  {/* Storage Bar */}
                  <div className={`${hudStatPanelClass} w-32 flex flex-col gap-1 ${isAndroidPlatform ? '' : 'transition-all'} ${tutorialState?.spotlightTarget === 'storage_panel' ? 'z-[60] relative animate-pulse ring-4 ring-yellow-400' : ''}`}>
                    <div className={`flex justify-between items-center text-xs font-bold ${isAndroidPlatform ? 'text-slate-100' : 'text-slate-700'}`}>
                      <span className="flex items-center gap-1"><Anchor className="w-3 h-3" /> {t('game.hud.storage', 'Storage')}</span>
                      <span className={storageRatio >= 0.96 ? 'text-red-500 animate-pulse' : storageRatio >= 0.81 ? 'text-orange-400' : storageRatio >= 0.61 ? 'text-yellow-400' : (isAndroidPlatform ? 'text-slate-300' : 'text-slate-500')}>
                        {displayWeight.toFixed(1)} / {upgrades.storageCapacity} kg
                      </span>
                    </div>
                    <div className={`w-full h-2 rounded-full overflow-hidden ${isAndroidPlatform ? 'bg-slate-800/90' : 'bg-slate-200'}`}>
                      <div
                        className={`h-full ${storageColor}`}
                        style={storageBarStyle}
                      />
                    </div>
                    {lavaBurnMs > 0 && !isSinking && (
                      <div className="text-xs text-orange-400 animate-pulse">
                        ⚠️ Lava weight rising...
                      </div>
                    )}
                  </div>
                  <div className={`${hudStatPanelClass} w-32 flex items-center justify-between text-xs font-bold ${isAndroidPlatform ? 'text-slate-100' : 'text-slate-700'} ${tutorialState?.spotlightTarget === 'hook_panel' ? 'z-[60] relative animate-pulse ring-4 ring-yellow-400' : ''}`}>
                    <span>{t('game.hud.hook', 'Hook')}</span>
                    <span className={hookAttempts === 0 ? 'text-red-500 animate-pulse' : (isAndroidPlatform ? 'text-slate-300' : 'text-slate-600')}>
                      {hookAttempts} / {maxHookAttempts}
                    </span>
                  </div>
                </div>
              )}
            </div>
            {perfStats?.enabled && (
              <div className="absolute left-3 bottom-3 z-50 bg-black/60 text-white text-[10px] rounded-md px-2 py-1 font-mono">
                <div>fps: {perfStats.fps}</div>
                <div>frame: {perfStats.avgFrameMs}ms</div>
                <div>update: {perfStats.avgUpdateMs}ms</div>
                <div>draw: {perfStats.avgDrawMs}ms</div>
                <div>fish: {perfStats.fishCount}</div>
                <div>level: {perfStats.level}</div>
              </div>
            )}
            {tutorialFrozen && overlayBackground && blurOverlayEnabled && !isTntAction && (
              <div
                className={`absolute inset-0 z-40 ${tutorialOverlayBackdropClass}`}
                onClick={() => {
                  if (tutorialAction === 'tap_anywhere') {
                    engineRef.current?.handleTutorialInteraction('tap_anywhere');
                  }
                }}
                style={{
                  background: overlayBackground,
                  pointerEvents: overlayBlocksInput ? 'auto' : 'none',
                  WebkitMaskImage: spotlightMask,
                  maskImage: spotlightMask
                }}
              />
            )}
            {tutorialFrozen && overlayBackground && !blurOverlayEnabled && !isTntAction && (
              <div
                className="absolute inset-0 z-40"
                onClick={() => {
                  if (tutorialAction === 'tap_anywhere') {
                    engineRef.current?.handleTutorialInteraction('tap_anywhere');
                  }
                }}
                style={{ background: overlayBackground, pointerEvents: overlayBlocksInput ? 'auto' : 'none' }}
              />
            )}
            {tutorialFrozen && isTntAction && tntCenter && (
              (() => {
                const rect = playAreaRef.current?.getBoundingClientRect();
                if (!rect) return null;
                const scaleX = rect.width / CANVAS_WIDTH;
                const scaleY = rect.height / CANVAS_HEIGHT;
                const targetWidth = tntGridSize * scaleX;
                const targetHeight = tntGridSize * scaleY;
                const targetLeft = tntCenter.x * scaleX - targetWidth / 2;
                const targetTop = tntCenter.y * scaleY - targetHeight / 2;
                const targetRect = {
                  left: targetLeft,
                  top: targetTop,
                  right: targetLeft + targetWidth,
                  bottom: targetTop + targetHeight,
                  width: targetWidth,
                  height: targetHeight
                };
                const previewRect = tntPreviewCenter
                  ? (() => {
                    const width = tntGridSize * scaleX;
                    const height = tntGridSize * scaleY;
                    const left = tntPreviewCenter.x * scaleX - width / 2;
                    const top = tntPreviewCenter.y * scaleY - height / 2;
                    return { left, top, right: left + width, bottom: top + height, width, height };
                  })()
                  : null;
                const windows = previewRect ? [targetRect, previewRect] : [targetRect];
                const xs = Array.from(new Set([0, rect.width, ...windows.flatMap(w => [w.left, w.right])])).sort((a, b) => a - b);
                const ys = Array.from(new Set([0, rect.height, ...windows.flatMap(w => [w.top, w.bottom])])).sort((a, b) => a - b);
                const blurRects: Array<{ left: number; top: number; width: number; height: number }> = [];
                for (let i = 0; i < xs.length - 1; i++) {
                  for (let j = 0; j < ys.length - 1; j++) {
                    const left = xs[i];
                    const top = ys[j];
                    const right = xs[i + 1];
                    const bottom = ys[j + 1];
                    const insideWindow = windows.some(w => left >= w.left && right <= w.right && top >= w.top && bottom <= w.bottom);
                    if (!insideWindow) {
                      blurRects.push({ left, top, width: right - left, height: bottom - top });
                    }
                  }
                }
                return (
                  <>
                    {blurRects.map((cell, idx) => (
                      <div
                        key={`tnt-blur-${idx}`}
                        className={`absolute z-40 pointer-events-none ${tutorialOverlayBackdropClass}`}
                        style={{
                          left: cell.left,
                          top: cell.top,
                          width: cell.width,
                          height: cell.height,
                          background: `rgba(0,0,0,${overlayOpacity})`
                        }}
                      />
                    ))}
                    <div
                      className="absolute z-50 pointer-events-none"
                      style={{
                        left: targetRect.left,
                        top: targetRect.top,
                        width: targetRect.width,
                        height: targetRect.height,
                        backgroundColor: 'rgba(160,160,160,0.18)',
                        backgroundImage: 'linear-gradient(to right, rgba(180,180,180,0.8) 1px, transparent 1px), linear-gradient(to bottom, rgba(180,180,180,0.8) 1px, transparent 1px)',
                        backgroundSize: `${targetRect.width / 3}px ${targetRect.height / 3}px`,
                        border: '2px solid rgba(180,180,180,0.9)',
                        boxShadow: '0 0 16px rgba(180,180,180,0.6)'
                      }}
                    />
                    {previewRect && (
                      <div
                        className="absolute z-50 pointer-events-none"
                        style={{
                          left: previewRect.left,
                          top: previewRect.top,
                          width: previewRect.width,
                          height: previewRect.height,
                          backgroundColor: 'rgba(255,60,60,0.12)',
                          backgroundImage: 'linear-gradient(to right, rgba(255,90,90,0.9) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,90,90,0.9) 1px, transparent 1px)',
                          backgroundSize: `${previewRect.width / 3}px ${previewRect.height / 3}px`,
                          border: '2px solid rgba(255,90,90,0.95)',
                          boxShadow: '0 0 24px rgba(255,90,90,0.7)'
                        }}
                      />
                    )}
                  </>
                );
              })()
            )}
            {isHarpoonAction && harpoonGuide && (
              (() => {
                const radius = Math.max(140, harpoonGuide.length);
                const startAngle = harpoonGuide.angle - Math.PI / 2;
                const endAngle = harpoonGuide.angle + Math.PI / 2;
                const cx = harpoonGuide.startX;
                const cy = harpoonGuide.startY;
                const startX = cx + radius * Math.cos(startAngle);
                const startY = cy + radius * Math.sin(startAngle);
                const endX = cx + radius * Math.cos(endAngle);
                const endY = cy + radius * Math.sin(endAngle);
                return (
                  <svg
                    className="absolute z-50 pointer-events-none"
                    style={{
                      left: cx - radius,
                      top: cy - radius,
                      width: radius * 2,
                      height: radius * 2
                    }}
                  >
                    <path
                      d={`M ${startX - (cx - radius)} ${startY - (cy - radius)} A ${radius} ${radius} 0 0 1 ${endX - (cx - radius)} ${endY - (cy - radius)}`}
                      stroke="rgba(255,255,255,0.75)"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                );
              })()
            )}
            {isHarpoonAction && tutorialTarget && (
              (() => {
                const rect = playAreaRef.current?.getBoundingClientRect();
                if (!rect) return null;
                const scaleX = rect.width / CANVAS_WIDTH;
                const scaleY = rect.height / CANVAS_HEIGHT;
                const size = Math.max(70, tutorialTarget.radius * Math.max(scaleX, scaleY) * 2.2);
                const left = tutorialTarget.centerX * scaleX - size / 2;
                const top = tutorialTarget.centerY * scaleY - size / 2;
                return (
                  <img
                    src={`/assets/fish/${tutorialTarget.type}_fish.png`}
                    alt=""
                    className="absolute z-50 animate-pulse"
                    style={{
                      left,
                      top,
                      width: size,
                      height: size,
                      filter: isAndroidPlatform ? 'none' : 'drop-shadow(0 0 16px rgba(255,255,255,0.9))'
                    }}
                  />
                );
              })()
            )}
            {spotlightFish && (
              <div
                className="absolute z-50 rounded-full border-2 border-yellow-300 animate-pulse pointer-events-none"
                style={{
                  left: spotlightFish.x - spotlightFish.radius,
                  top: spotlightFish.y - spotlightFish.radius,
                  width: spotlightFish.radius * 2,
                  height: spotlightFish.radius * 2,
                  boxShadow: '0 0 30px rgba(255,215,0,0.85)'
                }}
              />
            )}
            {harpoonGuide && (
              <div
                className="absolute z-50 pointer-events-none"
                style={{
                  left: harpoonGuide.startX,
                  top: harpoonGuide.startY,
                  width: harpoonGuide.length,
                  height: 4,
                  transformOrigin: '0 50%',
                  transform: `rotate(${harpoonGuide.angle}rad)`,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.7), rgba(255,255,255,0))',
                  boxShadow: '0 0 12px rgba(255,255,255,0.6)'
                }}
              />
            )}
            {tutorialState?.overlayText && (
              <div className={`absolute inset-x-0 z-50 flex justify-center pointer-events-none px-6 transition-all duration-500 ${tutorialState.step === 'l2_final' ? 'top-1/2 -translate-y-1/2' : (tutorialState.step === 'l2_storage' || tutorialState.step === 'l2_hook') ? 'top-[160px]' : 'top-8'}`}>
                <div className={`bg-black/85 border-4 border-yellow-400 rounded-[24px] px-8 py-4 shadow-[0_0_30px_rgba(0,0,0,0.5)] max-w-xs relative flex flex-col gap-4 ${tutorialPanelBackdropClass}`}>
                  <div className="text-xl font-display font-black text-yellow-400 text-center uppercase tracking-wide leading-tight">
                    {tutorialState.overlayText}
                  </div>
                  {isLevel2Tutorial && (
                    <div className="flex items-center justify-between w-full pointer-events-auto mt-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          engineRef.current?.handleTutorialInteraction('prev_step');
                        }}
                        className={`text-xs font-bold text-white/70 hover:text-white transition-colors border border-white/20 rounded-xl px-4 py-1.5 hover:bg-white/5 active:scale-95 ${tutorialState.step === 'l2_storage' ? 'opacity-0 pointer-events-none' : ''}`}
                      >
                        ← Previous
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          engineRef.current?.handleTutorialInteraction('skip_tutorial');
                        }}
                        className="text-[10px] font-black text-white/30 hover:text-white/60 transition-colors uppercase tracking-[0.15em]"
                      >
                        Skip
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          engineRef.current?.handleTutorialInteraction('next_step');
                        }}
                        className="text-xs font-bold text-yellow-400 hover:text-yellow-300 transition-colors border border-yellow-400/40 rounded-xl px-5 py-1.5 hover:bg-yellow-400/5 active:scale-95 flex items-center gap-1 shadow-[0_0_15px_rgba(250,204,21,0.1)]"
                      >
                        {tutorialState.step === 'l2_final' ? 'Let\'s Go!' : 'Next →'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3">
              {visibleBoosters.map((booster) => {
                const spotlighted = tutorialFrozen && tutorialState?.spotlightTarget === `${booster.id}_btn`;
                const pointerEnabled = !tutorialFrozen || spotlighted;
                return (
                  <button
                    key={booster.id}
                    onClick={() => handleBoosterClick(booster)}
                    className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all ${isAndroidPlatform
                      ? (booster.count === 0
                          ? 'opacity-50 grayscale'
                          : selectedBooster === booster.id
                            ? 'scale-125 ring-2 ring-sky-300 shadow-[0_0_0_4px_rgba(59,130,246,0.28)]'
                            : 'shadow-[0_8px_18px_rgba(2,12,27,0.28)]')
                      : (booster.count === 0
                          ? 'opacity-50 grayscale hover:scale-105'
                          : selectedBooster === booster.id
                            ? 'scale-125 drop-shadow-[0_0_15px_rgba(59,130,246,0.8)]'
                            : 'hover:scale-110 drop-shadow-md')
                    } ${spotlighted ? (isAndroidPlatform ? 'scale-125 ring-2 ring-yellow-300 shadow-[0_0_0_4px_rgba(255,215,0,0.22)] animate-pulse' : 'scale-125 drop-shadow-[0_0_20px_rgba(255,215,0,0.9)] animate-pulse') : ''}`}
                    style={{ pointerEvents: pointerEnabled ? 'auto' : 'none', zIndex: spotlighted ? 60 : undefined }}
                  >
                    <img
                      src={booster.imageSrc}
                      alt={booster.label}
                      className={`w-24 h-24 max-w-none object-contain scale-125 origin-center ${isAndroidPlatform ? '' : 'hover:scale-[1.4] transition-transform'}`}
                    />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold border border-white z-10">
                      {booster.count}
                    </span>
                    {selectedBooster === booster.id && (
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 border-blue-400 rounded-full w-20 h-20 animate-ping opacity-30 pointer-events-none" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Shop UI (Market / Capacity Shock) */}
        {gameState === "shop" && (
          <div className={marketOverlayClass}>
            <style>{`
              .btn-3d {
                position: relative;
                transition: all 0.1s ease;
                border-radius: 12px;
                font-weight: 900;
                text-transform: uppercase;
                letter-spacing: 0.05em;
                font-size: 14px;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
              }
              .btn-3d:active {
                transform: translateY(3px);
                border-bottom-width: 0px !important;
              }
              .btn-green  { background: #2ECC71; border-bottom: 4px solid #27AE60; color: white; }
              .btn-red    { background: #FF4757; border-bottom: 4px solid #D63031; color: white; }
              .btn-blue   { background: #3498DB; border-bottom: 4px solid #2980B9; color: white; }
              .btn-yellow { background: #F1C40F; border-bottom: 4px solid #D4AC0D; color: white; }
              .btn-indigo { background: #5865F2; border-bottom: 4px solid #4752C4; color: white; }
              .btn-disabled { background: #D1D5DB; border-bottom: 4px solid #9CA3AF; color: #6B7280; cursor: not-allowed; }

              .ocean-card {
                background: ${isAndroidPlatform ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.4)'};
                border: 1px solid ${isAndroidPlatform ? 'rgba(148, 163, 184, 0.24)' : 'rgba(255, 255, 255, 0.6)'};
                border-radius: 20px;
                padding: 12px;
                box-shadow: ${isAndroidPlatform ? '0 10px 24px rgba(15, 23, 42, 0.08)' : '0 4px 10px rgba(0, 0, 0, 0.03)'};
              }
              .section-header {
                font-size: 10px;
                font-weight: 900;
                color: #94A3B8;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                margin-bottom: 8px;
                padding-left: 2px;
              }
            `}</style>
            
            <div className="text-center relative pt-1">
              <Link href="/">
                <button className={marketHomeButtonClass}>
                  <HomeIcon className="w-5 h-5" />
                </button>
              </Link>
              <div className="flex flex-col items-center">
                <span className="text-slate-400 text-[9px] uppercase font-black tracking-widest leading-none mb-1 opacity-80">
                  {currentLevel === 1 ? t('common.training_bay', "Training Bay") : t('common.island_level', `Island Level ${currentLevel - 1}`, { level: currentLevel - 1 })}
                </span>
                <h2 className="text-xl font-display font-black text-slate-800 leading-tight">
                  {currentLevel === 1 ? t('common.tutorial_harbor', "Tutorial Harbor") : (LEVEL_NAMES[currentLevel] ?? t('common.deep_sea_market', "Deep Sea Market"))}
                </h2>
              </div>
              <div className="mt-1.5 text-xl font-black text-green-600 flex items-center justify-center gap-1.5 grayscale-[0.2]">
                <span className="text-lg leading-none">🪙</span>
                {score}
              </div>
            </div>

            {/* Sell Section */}
            <div className="ocean-card">
              <div className="flex justify-between items-center mb-2 px-1">
                <div className="section-header !mb-0">{t('common.sell_haul', "Sell Your Haul")}</div>
                <div className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md">{t('common.fish_count', '{count} Fish', { count: inventory.length })}</div>
              </div>
              
              <div className="flex gap-2 overflow-x-auto py-1 hide-scrollbar mb-2">
                {groupedInventory.length === 0 ? (
                  <div className={marketEmptyStateClass}>
                    {t('common.empty_nets', "Empty nets...")}
                  </div>
                ) : (
                  groupedInventory.map(item => (
                    <div
                      key={item.id}
                      className={marketInventoryCardClass}
                    >
                      <div className="relative w-12 h-12 flex items-center justify-center mb-1">
                        <img
                          src={resolveInventoryImage(item.type)}
                          alt={item.name}
                          className="max-w-full max-h-full w-auto h-auto object-contain"
                        />
                        {item.count > 1 && (
                          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-white">
                            {item.count}
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] font-black text-slate-700 text-center line-clamp-1">{item.name}</span>
                      <span className="text-[10px] font-bold text-green-600 mt-0.5 flex items-center gap-0.5">
                        <span>🪙</span>{item.totalValue}
                      </span>
                    </div>
                  ))
                )}
              </div>
              
              <button
                id="market-sell-all"
                onClick={handleSellAll}
                disabled={inventory.length === 0 && (!showMarketTutorial || marketTutorialStep !== 'sell')}
                className={`w-full h-11 btn-3d ${inventory.length === 0 ? 'btn-disabled' : 'btn-green'}`}
                style={{ zIndex: marketTutorialStep === 'sell' ? 9999 : undefined }}
              >
                {t('common.sell_all', "Sell All")}
              </button>
            </div>

            {/* Services */}
            <div className="ocean-card">
              <div className="section-header">{t('common.boat_services', "Boat Services")}</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="market-buy-fuel"
                  onClick={buyFuel}
                  disabled={upgrades.hasFuel && (!showMarketTutorial || marketTutorialStep !== 'fuel')}
                  className={`h-11 btn-3d flex flex-col !gap-0 !py-1 ${upgrades.hasFuel ? 'btn-disabled' : 'btn-red'}`}
                  style={{ zIndex: marketTutorialStep === 'fuel' ? 9999 : undefined }}
                >
                  <div className="flex items-center gap-1.5">
                    <Fuel className="w-4 h-4" />
                    <span className="text-[11px]">{t('common.refill_fuel', "Refill Fuel")}</span>
                  </div>
                  <span className="text-[9px] opacity-80">{currentLevel === 1 ? t('common.free', 'FREE') : `🪙 ${currentFuelCost}`}</span>
                </button>

                <button
                  onClick={() => repairHook(1)}
                  disabled={hookAttempts >= maxHookAttempts}
                  className={`h-11 btn-3d flex flex-col !gap-0 !py-1 ${hookAttempts >= maxHookAttempts ? 'btn-disabled' : 'btn-yellow'}`}
                >
                  <div className="flex items-center gap-1.5">
                    <Anchor className="w-4 h-4" />
                    <span className="text-[11px]">{t('common.repair_rod_btn', "Repair Rod")}</span>
                  </div>
                  <span className="text-[9px] opacity-80">{`🪙 ${repairCost}`}</span>
                </button>
              </div>

              {(!upgrades.hasFuel || (showMarketTutorial && marketTutorialStep === 'pass')) && (
                <button
                  id="market-use-pass"
                  onClick={() => {
                    if (showMarketTutorial && marketTutorialStep === 'pass' && passCards === 0) {
                      setShowTutorialPassGift(true);
                      return;
                    }
                    if (passCards > 0) {
                      if (usePassCard()) {
                        setPassCardsState(getPassCards());
                        setUpgrades(prev => ({ ...prev, hasFuel: true }));
                        if (showMarketTutorial && marketTutorialStep === 'pass') {
                          setMarketTutorialStep('continue');
                        }
                      }
                    } else {
                      setShowPassCardPurchase(true);
                    }
                  }}
                  className="w-full h-11 mt-2 btn-3d btn-indigo text-[11px]"
                  style={{ zIndex: marketTutorialStep === 'pass' ? 9999 : undefined }}
                >
                  <img src="/assets/pass_card.webp" alt="" className="w-4 h-5 object-contain" />
                  {passCards > 0 ? `${t('common.use_pass', 'Use Pass')} (${passCards})` : t('common.get_pass_card', "Get Pass Card")}
                </button>
              )}
            </div>

            {/* Power-ups Section */}
            <div className="flex flex-col items-center">
              <div className="section-header !text-center !mb-1">{t('common.powerup_collection', 'Power-up Collection')}</div>
              <div className="flex gap-1 items-center justify-center">
                {[
                  { id: 'harpoon', icon: '/assets/boosters/harpoon.png', count: activeBoosters.harpoon },
                  { id: 'net', icon: '/assets/boosters/net.png', count: activeBoosters.net },
                  { id: 'tnt', icon: '/assets/boosters/tnt.png', count: activeBoosters.tnt },
                  { id: 'anchor', icon: '/assets/boosters/the_anchor.png', count: activeBoosters.anchor }
                ].map((b) => (
	                  <button
	                    key={b.id}
	                    onClick={() => {
	                      AudioManager.getInstance().playSfx('click');
	                      setPurchaseBoosterType(b.id as any);
	                      setPurchaseModalOpen(true);
	                    }}
	                    className={`relative w-16 h-16 rounded-full flex items-center justify-center group active:scale-95 transition-all ${isAndroidPlatform ? 'shadow-[0_8px_18px_rgba(15,23,42,0.14)]' : 'hover:scale-110'}`}
	                  >
	                    <img src={b.icon} alt={b.id} className={`w-20 h-20 object-contain scale-110 ${isAndroidPlatform ? '' : 'drop-shadow-xl'}`} />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[11px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-white shadow-md z-10">
                      {b.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Final Actions */}
            <div className="flex flex-col gap-2 mt-auto pt-2">
              <button
                id="market-next-level"
                onClick={handleNextLevel}
                disabled={!upgrades.hasFuel && (!showMarketTutorial || marketTutorialStep !== 'continue')}
                className={`w-full h-14 btn-3d !text-lg ${upgrades.hasFuel ? 'btn-green ring-4 ring-green-400/20' : 'btn-disabled opacity-60'}`}
              >
                {upgrades.hasFuel ? t('common.set_sail_btn', "Set Sail!") : t('common.needs_fuel', "Needs Fuel")}
              </button>

              <button
                onClick={async () => {
                  AudioManager.getInstance().playSfx('click');
                  if (confirm(t('common.end_journey_confirm', "End current journey? All progress will be lost!"))) {
                    await runEndJourneyInterstitial(() => {
                      handleTriggerGameOver(t('common.end_journey_reason', "Out of Fuel! Journey ended at the market."), "out_of_fuel");
                    });
                  }
                }}
                className="w-full h-11 btn-3d btn-red opacity-60 hover:opacity-100 !text-[11px]"
              >
                {t('common.end_journey_btn', "End Journey (Surrender)")}
              </button>
            </div>
          </div>
        )}

        {gameState === "gameover" && (
          <GameOverModal
            score={scoreBreakdown ? scoreBreakdown.finalScore : score}
            island={currentLevel}
            scenario={gameOverScenario}
            onRetry={() => {
              if (currentLevel === 1) {
                window.location.reload();
              } else {
                setLocation("/levels");
              }
            }}
            scoreBreakdown={scoreBreakdown ?? undefined}
          />
        )}

        <AdFreeContinueModal
          isOpen={continueOffer !== null && hasPremiumContinueBenefits}
          scenario={continueOffer?.scenario ?? "rod_broken"}
          hasFullRefresh={runRights.fullRefill > 0}
          hasScenarioRefresh={
            continueOffer !== null &&
            (continueOffer.scenario === "rod_broken" ? runRights.rodRefill > 0 : runRights.storageRefill > 0)
          }
          instantContinueRemaining={
            continueOffer
              ? (continueOffer.scenario === "rod_broken" ? runRights.rodSaves : runRights.storageSaves)
              : 0
          }
          onUseFullRefresh={() => {
            if (!continueOffer || !engineRef.current) return;

            const shouldContinue = engineRef.current.fullyRestoreRunAndContinue();
            if (!shouldContinue) {
              finalizeGameOver(continueOffer.reason, continueOffer.scenario);
              setContinueOffer(null);
              return;
            }

            consumeRunRight(RUN_RIGHT_KEYS.fullRefill);
            syncStateFromEngine();
            refreshPremiumRuntime();
          }}
          onUseScenarioRefresh={() => {
            if (!continueOffer || !engineRef.current) return;

            const shouldContinue = continueOffer.scenario === "rod_broken"
              ? engineRef.current.restoreHooksToFullAndContinue()
              : engineRef.current.clearStorageAndContinue();

            if (!shouldContinue) {
              finalizeGameOver(continueOffer.reason, continueOffer.scenario);
              setContinueOffer(null);
              return;
            }

            consumeRunRight(
              continueOffer.scenario === "rod_broken"
                ? RUN_RIGHT_KEYS.rodRefill
                : RUN_RIGHT_KEYS.storageRefill
            );
            syncStateFromEngine();
            refreshPremiumRuntime();
          }}
          onUseInstantContinue={() => {
            if (!continueOffer) return;

            const shouldContinue = handleRegularContinueReward(continueOffer.scenario);
            if (!shouldContinue) {
              finalizeGameOver(continueOffer.reason, continueOffer.scenario);
              setContinueOffer(null);
              return;
            }

            consumeRunRight(
              continueOffer.scenario === "rod_broken"
                ? RUN_RIGHT_KEYS.rodSaves
                : RUN_RIGHT_KEYS.storageSaves
            );
            syncStateFromEngine();
            refreshPremiumRuntime();
          }}
          onGiveUp={() => {
            if (!continueOffer) return;
            const pendingOffer = continueOffer;
            void runEndJourneyInterstitial(() => {
              setContinueOffer(null);
              finalizeGameOver(pendingOffer.reason, pendingOffer.scenario);
            });
          }}
        />

        <GameOverContinueModal
          isOpen={continueOffer !== null && !hasPremiumContinueBenefits}
          scenario={continueOffer?.scenario ?? "rod_broken"}
          showGetAdFree={!premiumActive}
          onGetAdFree={() => setShowAdFreeInfoModal(true)}
          onWatchAd={async () => {
            if (!continueOffer) return;

            const rewarded = await runRewardedAdFlow(() => undefined);
            if (!rewarded) return;

            const shouldContinue = handleRegularContinueReward(continueOffer.scenario);

            if (!shouldContinue) {
              finalizeGameOver(continueOffer.reason, continueOffer.scenario);
              setContinueOffer(null);
              return;
            }

            syncStateFromEngine();
            refreshPremiumRuntime();
          }}
          onGiveUp={() => {
            if (!continueOffer) return;
            const pendingOffer = continueOffer;
            void runEndJourneyInterstitial(() => {
              setContinueOffer(null);
              finalizeGameOver(pendingOffer.reason, pendingOffer.scenario);
            });
          }}
        />

        <AdFreeInfoModal
          isOpen={showAdFreeInfoModal}
          isOwned={premiumActive}
          onClose={() => setShowAdFreeInfoModal(false)}
          monthlyPriceLabel={monthlyAdFreePriceLabel}
          monthlyPlanLabel={monthlyAdFreePlanLabel}
          yearlyPlanLabel={yearlyAdFreePlanLabel}
          onPurchaseMonthly={async () => {
            if (!isNativePlatform) return;
            try {
              await revenueCatService.initialize();
              const result = await revenueCatService.purchaseOffering(getRevenueCatPremiumOfferingId("monthly"));
              if (result.cancelled) return;

              const activeEntitlement = getActivePremiumEntitlement(result.customerInfo);
              setRevenueCatPremiumExpiryAt(activeEntitlement?.expirationDateMillis ?? 0);
              initRunRights();
              refreshPremiumRuntime();
              setShowAdFreeInfoModal(false);
              toast({
                title: t("ui.premium_store.ad_free_title", "Premium Activated"),
                description: t(
                  "ui.premium_store.ad_free_msg",
                  "Premium access is now active for {plan}. Premium rescue rights will refresh at the start of a new run.",
                  { plan: monthlyAdFreePlanLabel }
                ),
              });
            } catch (error) {
              console.error("Premium monthly purchase failed", error);
              toast({
                title: t("ui.purchase_failed", "Purchase Failed"),
                description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
                variant: "destructive",
              });
            }
          }}
          onPurchaseYearly={async () => {
            if (!isNativePlatform) return;
            try {
              await revenueCatService.initialize();
              const result = await revenueCatService.purchaseOffering(getRevenueCatPremiumOfferingId("yearly"));
              if (result.cancelled) return;

              const activeEntitlement = getActivePremiumEntitlement(result.customerInfo);
              setRevenueCatPremiumExpiryAt(activeEntitlement?.expirationDateMillis ?? 0);
              initRunRights();
              refreshPremiumRuntime();
              setShowAdFreeInfoModal(false);
              toast({
                title: t("ui.premium_store.ad_free_title", "Premium Activated"),
                description: t(
                  "ui.premium_store.ad_free_msg",
                  "Premium access is now active for {plan}. Premium rescue rights will refresh at the start of a new run.",
                  { plan: yearlyAdFreePlanLabel }
                ),
              });
            } catch (error) {
              console.error("Premium yearly purchase failed", error);
              toast({
                title: t("ui.purchase_failed", "Purchase Failed"),
                description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
                variant: "destructive",
              });
            }
          }}
        />

        {gameState === "win" && (
          <div className="absolute inset-0 bg-green-700/90 z-30 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700">
            <h2 className="text-5xl font-display font-bold text-white mb-4 uppercase tracking-tighter">{t('common.you_won', "You Won")}</h2>
            <p className="text-white text-lg mb-8 opacity-90 font-medium">{t('common.you_won_msg', "You reached all islands. It was a legendary journey!")}</p>
            <Button onClick={() => window.location.reload()} className="w-full py-8 text-2xl bg-white text-green-700 hover:bg-slate-100 font-display font-bold shadow-xl rounded-2xl">{t('common.restart_btn', "RESTART")}</Button>
          </div>
        )}

        {/* Pause Menu Overlay */}
        {isPaused && !curseCard && !discoveryFish && !itemRewardAnimation.currentItem && (
          <div className={pauseOverlayClass}>
            <div className={pauseCardClass}>
              <div className="text-center w-full">
                <div className="text-slate-500 text-xs uppercase font-black tracking-widest leading-none mb-1">
                  {currentLevel === 1 ? t('ui.tutorial', "Tutorial") : `${t('common.level', 'Level')} ${currentLevel - 1}`}
                </div>
                <h2 className="text-2xl font-display font-bold text-blue-600 leading-none mb-3">
                  {currentLevel === 1 ? t('common.training_bay', "Training Bay") : (LEVEL_NAMES[currentLevel] ?? t('common.deep_voyage', "Deep Voyage"))}
                </h2>
                <div className="flex items-center justify-center gap-3">
                  <div className="flex items-center justify-center gap-1.5 bg-yellow-50 px-4 py-2 rounded-2xl border border-yellow-100">
                    <span className="text-lg leading-none">🪙</span>
                    <span className="text-xl font-bold text-yellow-700">{score}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => setShowPassCardPurchase(true)}>
                    <img src="/assets/pass_card.webp" alt="Pass" className="w-5 h-6 object-contain" />
                    <span className="text-xl font-bold text-blue-700">{passCards}</span>
                    <div className="ml-1 bg-blue-600 text-white rounded-full p-0.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                    </div>
                  </div>
                </div>
              </div>

              <Button
                onClick={togglePause}
                className="w-full py-6 text-lg font-bold bg-primary hover:bg-primary/90 rounded-2xl flex items-center justify-center gap-3"
              >
                <Play className="w-5 h-5 fill-current" />
                {t('common.resume', 'Resume')}
              </Button>

              <div className="w-full space-y-4 rounded-[26px] border-2 border-slate-100 bg-slate-50/80 p-4">
                <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.16em] text-slate-400">
                  <span>{t('ui.sound_settings', 'Sound Settings')}</span>
                  <button
                    onClick={() => {
                      if (pauseAudioMuted) {
                        AudioManager.getInstance().unmute();
                        setPauseAudioMuted(false);
                      } else {
                        AudioManager.getInstance().mute();
                        setPauseAudioMuted(true);
                      }
                    }}
                    className={`relative h-8 w-24 rounded-full transition-colors ${pauseAudioMuted ? "bg-slate-300" : "bg-blue-500"}`}
                  >
                    <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${pauseAudioMuted ? "left-1" : "left-[3.25rem]"}`} />
                    <span className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-black text-white">
                      <span className={!pauseAudioMuted ? "opacity-100" : "opacity-40"}>ON</span>
                      <span className={pauseAudioMuted ? "opacity-100" : "opacity-40"}>OFF</span>
                    </span>
                  </button>
                </div>

                <div>
                  <label className={`mb-2 flex items-center justify-between gap-3 ${pauseAudioMuted ? "opacity-50" : ""}`}>
                    <span className="flex items-center gap-2 text-sm font-black text-slate-700">
                      <Music className="w-4 h-4 text-slate-500" />
                      {t('ui.music_volume', 'Music Volume')}
                    </span>
                    <span className="text-sm font-black text-slate-600">%{pauseMusicVolumePercent}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pauseMusicVolumePercent}
                    disabled={pauseAudioMuted}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      setPauseMusicVolumePercent(value);
                      AudioManager.getInstance().setMusicVolume(value / 100);
                    }}
                    className="w-full accent-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className={`mb-2 flex items-center justify-between gap-3 ${pauseAudioMuted ? "opacity-50" : ""}`}>
                    <span className="flex items-center gap-2 text-sm font-black text-slate-700">
                      <Volume2 className="w-4 h-4 text-slate-500" />
                      {t('ui.sfx_volume', 'SFX Volume')}
                    </span>
                    <span className="text-sm font-black text-slate-600">%{pauseSfxVolumePercent}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pauseSfxVolumePercent}
                    disabled={pauseAudioMuted}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      setPauseSfxVolumePercent(value);
                      AudioManager.getInstance().setSfxVolume(value / 100);
                    }}
                    className="w-full accent-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="w-full rounded-[26px] border-2 border-slate-100 bg-slate-50/80 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-[11px] font-black uppercase tracking-[0.16em] text-slate-400">
                    {t('common.inventory', 'Inventory')}
                  </div>
                  <div className="text-[10px] font-black text-blue-500 bg-white px-2 py-1 rounded-full border border-blue-100">
                    {t('common.fish_count', '{count} Fish', { count: inventory.length })}
                  </div>
                </div>

                <div className="max-h-52 overflow-y-auto pr-1">
                  {groupedInventory.length === 0 ? (
                    <div className="w-full text-center py-8 text-[11px] font-bold text-slate-400 italic bg-white rounded-2xl border border-dashed border-slate-200">
                      {t('common.empty_nets', "Empty nets...")}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2">
                      {groupedInventory.map(item => (
                        <div
                          key={`pause-${item.id}`}
                          className="relative rounded-2xl border border-slate-200 bg-white p-2 shadow-sm flex flex-col items-center min-h-[96px]"
                        >
                          <div className="w-12 h-12 flex items-center justify-center mt-1">
                            <img
                              src={resolveInventoryImage(item.type)}
                              alt={item.name}
                              className="max-w-full max-h-full w-auto h-auto object-contain"
                            />
                          </div>
                          <div className="mt-2 text-[9px] font-black text-slate-700 text-center leading-tight line-clamp-2">
                            {item.name}
                          </div>
                          <div className="absolute right-1.5 bottom-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[9px] font-black flex items-center justify-center border border-white">
                            {item.count}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {curseCard && (
          <CursedLevelCard
            curse={curseCard}
            onClose={() => {
              setCurseCard(null);
              if (engineRef.current) {
                engineRef.current.resume();
                setIsPaused(false);
              }
            }}
          />
        )}



        {purchaseBoosterType && (
          <BoosterPurchaseModal
            isOpen={purchaseModalOpen}
            onClose={() => {
              setPurchaseModalOpen(false);
              setPurchaseBoosterType(null);
              if (engineRef.current) {
                engineRef.current.resume();
                setIsPaused(false);
              }
            }}
            boosterType={purchaseBoosterType}
            priceLabels={boosterPriceLabels}
            onPurchase={handlePurchase}
          />
        )}


        <InsufficientFuelModal
          isOpen={showFuelModal}
          onClose={() => setShowFuelModal(false)}
          rewardAmount={adReward}
          remainingAdViews={remainingMarketRewardedAds}
          adViewLimit={MARKET_REWARDED_AD_LIMIT}
          watchAdDisabled={remainingMarketRewardedAds <= 0}
          onWatchAd={async () => {
            const rewarded = await runMarketRewardedAdFlow(() => {
              applyWatchAdReward();
            });
            if (!rewarded) return;
            if (score + adReward >= currentFuelCost) {
              setShowFuelModal(false);
            }
          }}
          onGetPassCard={() => {
            setShowFuelModal(false);
            setShowPassCardPurchase(true);
          }}
          onUsePassCard={() => {
            if (usePassCard()) {
              setPassCardsState(getPassCards());
              setUpgrades(prev => ({ ...prev, hasFuel: true }));
              setShowFuelModal(false);
            }
          }}
          onGiveUp={() => {
            void runEndJourneyInterstitial(() => {
              setShowFuelModal(false);
              handleTriggerGameOver("Insufficient fuel to continue the journey.", "out_of_fuel");
            });
          }}
          fuelCost={currentFuelCost}
          passCards={passCards}
        />

        <InsufficientRepairModal
          isOpen={showRepairModal}
          onClose={() => setShowRepairModal(false)}
          rewardAmount={adReward}
          remainingAdViews={remainingMarketRewardedAds}
          adViewLimit={MARKET_REWARDED_AD_LIMIT}
          watchAdDisabled={remainingMarketRewardedAds <= 0}
          onWatchAd={async () => {
            const rewarded = await runMarketRewardedAdFlow(() => {
              applyWatchAdReward();
            });
            if (!rewarded) return;
            if (score + adReward >= repairCost) {
              setShowRepairModal(false);
            }
          }}
          repairCost={repairCost}
        />

        {showPassCardPurchase && (
          <PassCardPurchaseModal
            onClose={() => {
              setShowPassCardPurchase(false);
              if (gameState === "playing" && !showFuelModal && !showRepairModal) {
                if (engineRef.current && isPaused) {
                  engineRef.current.resume();
                  setIsPaused(false);
                }
              }
            }}
            priceLabels={passCardPriceLabels}
            onPurchase={(amount) => {
              return (async () => {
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
              })();
            }}
          />
        )}

        {/* Back Link at bottom (only in playing) */}
        {!isPaused && gameState === "playing" && (
          <Link href="/" className="absolute bottom-6 left-6 z-30 p-3 bg-white/20 backdrop-blur rounded-full hover:bg-white/40 transition-colors">
            <ArrowLeft className="text-white w-6 h-6" />
          </Link>
        )}

        {showWelcomeGift && (
          <WelcomeGiftModal onClaim={handleClaimGift} />
        )}

        {showTutorialPassGift && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-[40px] w-full max-w-sm p-8 shadow-2xl flex flex-col items-center text-center gap-6 border-4 border-blue-100 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl pointer-events-none" />
              
              <div className="w-32 h-44 relative animate-bounce-slow">
                <img src="/assets/pass_card.webp" alt="Pass Card" className="w-full h-full object-contain drop-shadow-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent skew-x-[-20deg] animate-shimmer" />
              </div>

              <div>
                <h2 className="text-3xl font-display font-black text-blue-600 drop-shadow-sm">{t('tutorial.gift_title', 'Tutorial Gift!')}</h2>
                <p className="text-slate-500 font-bold mt-2">
                  {t('tutorial.gift_msg', 'Here is a free Pass Card to show you how it works!')}
                </p>
              </div>

              <Button
                onClick={() => {
                  addPassCards(1);
                  setPassCardsState(getPassCards());
                  setShowTutorialPassGift(false);
                  
                  // Automatically complete the 'pass' step and move to 'continue'
                  if (showMarketTutorial && marketTutorialStep === 'pass') {
                    setUpgrades(prev => ({ ...prev, hasFuel: true }));
                    setMarketTutorialStep('continue');
                  }
                }}
                className="w-full py-8 text-xl font-display font-black bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-3xl shadow-xl border-b-8 border-blue-800 active:translate-y-1 active:border-b-4 transition-all"
              >
                {t('common.claim', 'CLAIM!')}
              </Button>
            </div>
            <style>{`
              @keyframes shimmer { 0% { left: -100%; } 100% { left: 100%; } }
              .animate-shimmer { animation: shimmer 3s infinite; }
              @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
              .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
            `}</style>
          </div>
        )}

        {showMarketTutorial && (
          <MarketTutorialOverlay step={marketTutorialStep} />
        )}

        {discoveryFish && (
          <FishDiscoveryOverlay
            fish={{
              id: discoveryFish,
              name: OBJECT_MATRIX[discoveryFish === 'bubbles' ? 'env_bubbles' : discoveryFish].names[0],
              imageUrl: getDiscoveryImagePath(discoveryFish === 'bubbles' ? 'env_bubbles' : discoveryFish),
            }}
            onDismiss={() => {
              const fishId = discoveryFish;
              setDiscoveryFish(null);
              setDiscoveryCard(fishId === 'bubbles' ? 'env_bubbles' : fishId);
            }}
          />
        )}

        {itemRewardAnimation.currentItem && (
          <ItemRewardOverlay
            item={itemRewardAnimation.currentItem as {
              id: "gold_doubloon" | "env_bubbles" | "shell";
              name: string;
              imageUrl: string;
              quantity?: number;
            }}
            phase={itemRewardAnimation.phase}
            prefersReducedMotion={itemRewardAnimation.prefersReducedMotion}
            onDismiss={itemRewardAnimation.dismiss}
          />
        )}

        {discoveryCard && (
          <InfoCard
            entityKey={discoveryCard}
            onClose={() => {
              setDiscoveryCard(null);
              if (engineRef.current) {
                engineRef.current.resume();
                setIsPaused(false);
              }
            }}
          />
        )}
      </div>
      {/* Game Over Fade Overlay */}
      <div
        className="fixed inset-0 bg-black pointer-events-none z-[99999] transition-opacity duration-1000"
        style={{ opacity: isGameOverFading ? 1 : 0 }}
      />
    </div>
  );
}
