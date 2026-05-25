import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GameEngine,
  SEA_LEVEL_Y,
  type GameEnginePlayableConfig,
} from "@/game/GameEngine";
import { OBJECT_MATRIX, type Entity, type GameState } from "./playableTypes";
import { PLAYABLE_BACKGROUND_THEME, PLAYABLE_LEVEL_CONFIG } from "./playableGameData";
import { VEHICLES, getEffectiveStats } from "./playableVehicles";
import { openStoreFromCta } from "./storeRouting";
import { AdHUD, type UpgradeTutorialTarget } from "./AdHUD";
import { CTAOverlay } from "./CTAOverlay";
import { GameOverOverlay } from "./GameOverOverlay";
import { IntroTutorialOverlay } from "./IntroTutorialOverlay";
import { UpgradeTutorialOverlay } from "./UpgradeTutorialOverlay";
import {
  BOAT_UPGRADE_COST_LEVEL_1_TO_2,
  BOAT_UPGRADE_COST_LEVEL_2_TO_3,
  CTA_TRIGGER_SECONDS,
  PLAYABLE_INTRO_TUTORIAL_FISH_ID,
  PLAYABLE_INTRO_TUTORIAL_FISH_TYPE,
  PLAYABLE_INTRO_TUTORIAL_FISH_X,
  PLAYABLE_INTRO_TUTORIAL_FISH_Y,
  PLAYABLE_FISH_TYPES,
  PLAYABLE_BOAT_LEVEL_TO_ID,
  PLAYABLE_LEVEL,
  PLAYABLE_OBJECT_WEIGHTS,
  PLAYABLE_ROD_VISUAL_LEVELS,
  ROD_BROKEN_CTA_DELAY_MS,
  ROD_UPGRADE_COST_LEVEL_1_TO_2,
  ROD_UPGRADE_COST_LEVEL_2_TO_3,
} from "./adConfig";

import bubbleFish from "./generated-assets/bubble_fish.png";
import bubblesSprite from "./generated-assets/bubbles.png";
import candyFish from "./generated-assets/candy_fish.png";
import crystalFish from "./generated-assets/crystal_fish.png";
import goldDoubloon from "./generated-assets/gold_doubloon.png";
import lavaFish from "./generated-assets/lava_fish.png";
import leafFish from "./generated-assets/leaf_fish.png";
import moonFish from "./generated-assets/moon_fish.png";
import mushroomFish from "./generated-assets/mushroom_fish.png";
import rodOriginalL1 from "./generated-assets/rod_hook_l1_playable.png";
import rodOriginalL3 from "./generated-assets/rod_hook_l3_playable.png";
import rodOriginalL5 from "./generated-assets/rod_hook_l5_playable.png";
import sakuraFish from "./generated-assets/sakura_fish.png";
import seaKelp from "./generated-assets/sea_kelp.png";
import seaRock from "./generated-assets/sea_rock.png";
import shell from "./generated-assets/shell.png";
import rodBrokenGameOverArt from "./generated-assets/rod_broken_game_over.png";
import storageFullGameOverArt from "./generated-assets/storage_full_game_over.png";
import paintedSkiffBoat from "./generated-assets/the_painted_skiff.png";
import speedsterBoat from "./generated-assets/the_speedster.png";
import captainsBoat from "./generated-assets/the_captains_vessel.png";
import tideFish from "./generated-assets/tide_fish.png";
import zapFish from "./generated-assets/zap_fish.png";

type PlayableDisplayLevel = 1 | 2 | 3;

const EMPTY_UPGRADE_FLAGS = [0, 0, 0, 0, 0] as const;
const PLAYABLE_VEHICLE_BY_ID = VEHICLES.reduce(
  (vehicleMap, vehicle) => {
    vehicleMap[vehicle.id as (typeof PLAYABLE_BOAT_LEVEL_TO_ID)[PlayableDisplayLevel]] = vehicle;
    return vehicleMap;
  },
  {} as Record<(typeof PLAYABLE_BOAT_LEVEL_TO_ID)[PlayableDisplayLevel], (typeof VEHICLES)[number]>,
);

const PLAYABLE_ROD_FLAG_PRESETS: Record<PlayableDisplayLevel, number[]> = {
  1: [0, 0, 0, 0, 0],
  2: [1, 1, 0, 0, 0],
  3: [1, 1, 1, 1, 0],
};

const PLAYABLE_SPRITE_ASSETS: Record<string, string> = {
  fish_bubble: bubbleFish,
  fish_sakura: sakuraFish,
  fish_zap: zapFish,
  fish_candy: candyFish,
  fish_moon: moonFish,
  fish_lava: lavaFish,
  fish_crystal: crystalFish,
  fish_leaf: leafFish,
  fish_tide: tideFish,
  fish_mushroom: mushroomFish,
  fish_env_bubbles: bubblesSprite,
  fish_sea_kelp: seaKelp,
  fish_sea_kelp_horizontal: seaKelp,
  fish_sea_rock: seaRock,
  fish_sea_rock_large: seaRock,
  fish_gold_doubloon: goldDoubloon,
  fish_shell: shell,
  boat_t2: paintedSkiffBoat,
  boat_t5: speedsterBoat,
  boat_t7: captainsBoat,
  rod_l1: rodOriginalL1,
  rod_l3: rodOriginalL3,
  rod_l5: rodOriginalL5,
};

type HudSnapshot = {
  coins: number;
};

type PlayableGameOverScenario = "rod_broken" | "storage_full";

type PlayableGameOverState = {
  scenario: PlayableGameOverScenario;
  title: string;
  message: string;
  artSrc: string;
};

function getRodUpgradeCost(displayLevel: PlayableDisplayLevel) {
  if (displayLevel === 1) return ROD_UPGRADE_COST_LEVEL_1_TO_2;
  if (displayLevel === 2) return ROD_UPGRADE_COST_LEVEL_2_TO_3;
  return null;
}

function getBoatUpgradeCost(displayLevel: PlayableDisplayLevel) {
  if (displayLevel === 1) return BOAT_UPGRADE_COST_LEVEL_1_TO_2;
  if (displayLevel === 2) return BOAT_UPGRADE_COST_LEVEL_2_TO_3;
  return null;
}

function buildPlayableLoadout(
  boatLevel: PlayableDisplayLevel,
  rodLevel: PlayableDisplayLevel,
) {
  const vehicleId = PLAYABLE_BOAT_LEVEL_TO_ID[boatLevel];
  const vehicle = PLAYABLE_VEHICLE_BY_ID[vehicleId];
  const rodFlags = PLAYABLE_ROD_FLAG_PRESETS[rodLevel];
  const effectiveStats = getEffectiveStats(vehicle, [...EMPTY_UPGRADE_FLAGS], rodFlags);
  const rodVisualLevel = PLAYABLE_ROD_VISUAL_LEVELS[rodLevel];

  return {
    vehicleId,
    upgrades: {
      rodLevel: rodVisualLevel,
      hookSpriteLevel: rodVisualLevel,
      boatLevel,
      hasFuel: true,
      storageCapacity: effectiveStats.storage,
      swingSpeed: effectiveStats.swingSpeed,
      castSpeed: effectiveStats.castSpeed,
      returnSpeed: effectiveStats.returnSpeed,
      hookDepth: effectiveStats.hookDepth,
      castAttempts: effectiveStats.castAttempts,
      coralProtection: effectiveStats.coralProtection,
      kelpDuration: effectiveStats.kelpDuration,
    } satisfies GameState["upgrades"],
  };
}

function createIntroTutorialFish(): Entity {
  const fishConfig = OBJECT_MATRIX[PLAYABLE_INTRO_TUTORIAL_FISH_TYPE];

  return {
    id: PLAYABLE_INTRO_TUTORIAL_FISH_ID,
    type: PLAYABLE_INTRO_TUTORIAL_FISH_TYPE,
    name: fishConfig.names[0]!,
    x: PLAYABLE_INTRO_TUTORIAL_FISH_X,
    y: PLAYABLE_INTRO_TUTORIAL_FISH_Y,
    speed: 1.25,
    value: fishConfig.value,
    weight: fishConfig.weightMultiplier,
    color: fishConfig.colors[0]!,
    radius: fishConfig.radius,
    direction: -1,
    startY: PLAYABLE_INTRO_TUTORIAL_FISH_Y,
    animationOffset: 0.18,
    fleeVelocityX: 0,
    fleeVelocityY: 0,
  };
}

function createInitialState(): GameState {
  const levelConfig = PLAYABLE_LEVEL_CONFIG[PLAYABLE_LEVEL]!;
  const initialLoadout = buildPlayableLoadout(1, 1);
  const upgrades = initialLoadout.upgrades;

  return {
    score: 0,
    startLevel: PLAYABLE_LEVEL,
    level: PLAYABLE_LEVEL,
    region: levelConfig.region,
    fuelCost: levelConfig.fuelCost,
    timeRemaining: levelConfig.duration,
    isPlaying: false,
    weather: "sunny",
    hook: {
      angle: Math.PI / 2,
      length: 0,
      state: "idle",
      direction: 1,
      x: CANVAS_WIDTH / 2,
      y: SEA_LEVEL_Y,
      caughtEntity: null,
      caughtEntities: [],
    },
    fishes: [createIntroTutorialFish()],
    inventory: [],
    upgrades,
    currentStorage: 0,
    storageReliefWeight: 0,
    hookAttempts: upgrades.castAttempts,
    maxHookAttempts: upgrades.castAttempts,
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
    activeCurse: "none",
    curseTimerMs: 0,
    isPaused: false,
    isTimeFrozen: false,
    boatX: CANVAS_WIDTH / 2 - 50,
    shakeX: 0,
    boatBob: 0,
    hookX: CANVAS_WIDTH / 2,
    hookY: SEA_LEVEL_Y,
    hookRotation: 0,
    entities: [],
    coins: 0,
    boosters: {
      speed: false,
      lucky: false,
      value: false,
      harpoon: 0,
      net: 0,
      tnt: 0,
      anchor: 0,
    },
    activeBooster: null,
    anchorEffectTimerMs: 0,
    startTimerMs: 750,
    currentCombo: 0,
  };
}

function getCanvasPoint(
  event: ReactPointerEvent<HTMLCanvasElement>,
  canvas: HTMLCanvasElement,
) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

export function PlayableAdApp() {
  const backgroundCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const hasInitializedRef = useRef(false);
  const ctaTimerRef = useRef<number | null>(null);
  const gameOverCtaTimerRef = useRef<number | null>(null);
  const overlayVisibleRef = useRef(false);
  const gameOverVisibleRef = useRef(false);
  const firstInteractionRef = useRef(false);
  const introTutorialVisibleRef = useRef(true);
  const upgradeTutorialTargetRef = useRef<UpgradeTutorialTarget | null>(null);
  const rodUpgradeTutorialShownRef = useRef(false);
  const boatUpgradeTutorialShownRef = useRef(false);
  const [displayBoatLevel, setDisplayBoatLevel] = useState<PlayableDisplayLevel>(1);
  const [displayRodLevel, setDisplayRodLevel] = useState<PlayableDisplayLevel>(1);
  const [hud, setHud] = useState<HudSnapshot>({
    coins: 0,
  });
  const [ctaVisible, setCtaVisible] = useState(false);
  const [introTutorialVisible, setIntroTutorialVisible] = useState(true);
  const [upgradeTutorialTarget, setUpgradeTutorialTarget] =
    useState<UpgradeTutorialTarget | null>(null);
  const [gameOver, setGameOver] = useState<PlayableGameOverState | null>(null);
  const [isDesktopBrowserPreview, setIsDesktopBrowserPreview] = useState(false);
  const [isMobilePerformanceMode, setIsMobilePerformanceMode] = useState(false);

  const playableConfig = useMemo<GameEnginePlayableConfig>(
    () => ({
      activeVehicleId: PLAYABLE_BOAT_LEVEL_TO_ID[1],
      fishSpawnTypes: PLAYABLE_FISH_TYPES,
      objectSpawnWeights: PLAYABLE_OBJECT_WEIGHTS,
      staticBackgroundLevel: PLAYABLE_LEVEL,
      introTutorial: true,
    }),
    [],
  );
  const syncHudFromEngine = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const state = engine.getState();
    const nextHud = {
      coins: Math.floor(state.score),
    };

    setHud((previous) => {
      if (previous.coins === nextHud.coins) {
        return previous;
      }
      return nextHud;
    });
  };

  const clearSessionTimers = () => {
    if (ctaTimerRef.current !== null) {
      window.clearTimeout(ctaTimerRef.current);
      ctaTimerRef.current = null;
    }
    if (gameOverCtaTimerRef.current !== null) {
      window.clearTimeout(gameOverCtaTimerRef.current);
      gameOverCtaTimerRef.current = null;
    }
  };

  const showCtaOverlay = (presentation: "standard" | "gameover" = "standard") => {
    const engine = engineRef.current;
    overlayVisibleRef.current = true;
    setCtaVisible(true);
    if (presentation === "standard") {
      engine?.pause();
    }
  };

  const showUpgradeTutorial = (target: UpgradeTutorialTarget) => {
    const engine = engineRef.current;
    upgradeTutorialTargetRef.current = target;
    setUpgradeTutorialTarget(target);
    engine?.pause();
  };

  const finishUpgradeTutorial = (target: UpgradeTutorialTarget) => {
    if (upgradeTutorialTargetRef.current !== target) return;
    const engine = engineRef.current;
    upgradeTutorialTargetRef.current = null;
    setUpgradeTutorialTarget(null);
    engine?.resume();
  };

  useEffect(() => {
    introTutorialVisibleRef.current = introTutorialVisible;
  }, [introTutorialVisible]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const previewMediaQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 768px)",
    );
    const { search } = window.location;
    const searchParams = new URLSearchParams(search);
    const shouldUsePhoneFramePreview = searchParams.get("desktopPreview") === "1";

    const syncPreviewMode = () => {
      setIsDesktopBrowserPreview(shouldUsePhoneFramePreview && previewMediaQuery.matches);
    };

    syncPreviewMode();
    previewMediaQuery.addEventListener("change", syncPreviewMode);

    return () => {
      previewMediaQuery.removeEventListener("change", syncPreviewMode);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const coarsePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    const mobileUa =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    setIsMobilePerformanceMode(Boolean(coarsePointer || mobileUa));
  }, []);

  useEffect(() => {
    overlayVisibleRef.current = ctaVisible;
  }, [ctaVisible]);

  useEffect(() => {
    gameOverVisibleRef.current = gameOver !== null;
  }, [gameOver]);

  useEffect(() => {
    const syncInterval = window.setInterval(syncHudFromEngine, 100);
    return () => {
      window.clearInterval(syncInterval);
    };
  }, []);

  useEffect(() => {
    const initGame = () => {
      if (hasInitializedRef.current) return;
      const mainCanvas = mainCanvasRef.current;
      const backgroundCanvas = backgroundCanvasRef.current;
      if (!mainCanvas || !backgroundCanvas) return;

      const ctx = mainCanvas.getContext("2d");
      const bgCtx = backgroundCanvas.getContext("2d");
      if (!ctx || !bgCtx) return;

      hasInitializedRef.current = true;
      const initialState = createInitialState();
      const engine = new GameEngine(
        ctx,
        bgCtx,
        null,
        initialState,
        {
          onGameOver: (_score, _level, reason, scenario) => {
            syncHudFromEngine();
            clearSessionTimers();
            overlayVisibleRef.current = false;
            setCtaVisible(false);
            const resolvedScenario = scenario ?? "rod_broken";
            const title =
              resolvedScenario === "storage_full"
                ? "Aşırı Yük! Tekne Battı!"
                : "Eyvah! Olta Kırıldı!";
            const message =
              reason ??
              (resolvedScenario === "storage_full"
                ? "Teknen yükü taşıyamadı ve battı."
                : "Tüm kancalar kırıldı. Sefer burada bitti.");
            setGameOver({
              scenario: resolvedScenario,
              title,
              message,
              artSrc:
                resolvedScenario === "storage_full"
                  ? storageFullGameOverArt
                  : rodBrokenGameOverArt,
            });

            if (resolvedScenario === "rod_broken") {
              gameOverCtaTimerRef.current = window.setTimeout(() => {
                showCtaOverlay("gameover");
              }, ROD_BROKEN_CTA_DELAY_MS);
            }
          },
          onScoreUpdate: () => syncHudFromEngine(),
          onEarning: () => syncHudFromEngine(),
          onLevelComplete: () => undefined,
          onFishCaught: () => syncHudFromEngine(),
          onBoosterUsed: () => undefined,
          onHookBreak: () => syncHudFromEngine(),
        },
        {
          isAndroidPlatform: isMobilePerformanceMode,
          audioEnabled: false,
          playableAdConfig: playableConfig,
          spriteAssets: PLAYABLE_SPRITE_ASSETS,
        },
      );

      engineRef.current = engine;
      engine.start();
      syncHudFromEngine();
    };

    initGame();

    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
      hasInitializedRef.current = false;
    };
  }, [isMobilePerformanceMode, playableConfig]);

  useEffect(() => {
    return () => {
      clearSessionTimers();
    };
  }, []);

  const applyLoadout = (
    nextBoatLevel: PlayableDisplayLevel,
    nextRodLevel: PlayableDisplayLevel,
    feedbackType?: "boat" | "rod",
  ) => {
    const engine = engineRef.current;
    if (!engine) return;
    const nextLoadout = buildPlayableLoadout(nextBoatLevel, nextRodLevel);
    engine.applyPlayableLoadout(nextLoadout.vehicleId, nextLoadout.upgrades);
    if (feedbackType) {
      engine.triggerUpgradeFeedback(feedbackType);
    }
    syncHudFromEngine();
  };

  const handleRodUpgrade = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const currentCost = getRodUpgradeCost(displayRodLevel);
    const state = engine.getState();
    const currentCoins = Math.floor(state.score);
    if (currentCost === null || displayRodLevel >= 3) return;
    if (currentCoins < currentCost) {
      syncHudFromEngine();
      return;
    }

    const nextDisplayLevel = (displayRodLevel + 1) as 2 | 3;
    state.score = Math.max(0, state.score - currentCost);
    setHud({ coins: Math.floor(state.score) });

    setDisplayRodLevel(nextDisplayLevel);
    applyLoadout(displayBoatLevel, nextDisplayLevel, "rod");
    finishUpgradeTutorial("rod");
  };

  const handleBoatUpgrade = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const currentCost = getBoatUpgradeCost(displayBoatLevel);
    const state = engine.getState();
    const currentCoins = Math.floor(state.score);
    if (currentCost === null || displayBoatLevel >= 3) return;
    if (currentCoins < currentCost) {
      syncHudFromEngine();
      return;
    }

    const nextDisplayLevel = (displayBoatLevel + 1) as 2 | 3;
    state.score = Math.max(0, state.score - currentCost);
    setHud({ coins: Math.floor(state.score) });

    setDisplayBoatLevel(nextDisplayLevel);
    applyLoadout(nextDisplayLevel, displayRodLevel, "boat");
    finishUpgradeTutorial("boat");
  };

  const handleCanvasPointerDown = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    const engine = engineRef.current;
    const canvas = mainCanvasRef.current;
    if (!engine || !canvas || overlayVisibleRef.current || gameOverVisibleRef.current) return;
    if (upgradeTutorialTargetRef.current) return;

    if (!firstInteractionRef.current) {
      firstInteractionRef.current = true;
      ctaTimerRef.current = window.setTimeout(() => {
        showCtaOverlay("standard");
      }, CTA_TRIGGER_SECONDS * 1000);
    }

    if (introTutorialVisibleRef.current) {
      introTutorialVisibleRef.current = false;
      setIntroTutorialVisible(false);
      engine.completePlayableIntroTutorial();
    }

    const point = getCanvasPoint(event, canvas);
    engine.handlePointerDown(point.x, point.y);
  };

  const handleCanvasPointerMove = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    const engine = engineRef.current;
    const canvas = mainCanvasRef.current;
    if (!engine || !canvas || overlayVisibleRef.current || gameOverVisibleRef.current) return;
    if (upgradeTutorialTargetRef.current) return;

    const point = getCanvasPoint(event, canvas);
    engine.handlePointerMove(point.x, point.y);
  };

  const handleCanvasPointerUp = (
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) => {
    const engine = engineRef.current;
    const canvas = mainCanvasRef.current;
    if (!engine || !canvas || overlayVisibleRef.current || gameOverVisibleRef.current) return;
    if (upgradeTutorialTargetRef.current) return;

    const point = getCanvasPoint(event, canvas);
    engine.handlePointerUp(point.x, point.y);
  };

  const nextRodCost = getRodUpgradeCost(displayRodLevel);
  const nextBoatCost = getBoatUpgradeCost(displayBoatLevel);
  const canUpgradeRod = nextRodCost !== null && hud.coins >= nextRodCost;
  const canUpgradeBoat = nextBoatCost !== null && hud.coins >= nextBoatCost;

  useEffect(() => {
    const target = upgradeTutorialTargetRef.current;
    const engine = engineRef.current;
    if (!target || !engine) return;

    const currentCoins = Math.floor(engine.getState().score);
    const currentCost =
      target === "boat"
        ? getBoatUpgradeCost(displayBoatLevel)
        : getRodUpgradeCost(displayRodLevel);

    if (currentCost !== null && currentCoins >= currentCost) return;

    if (target === "boat") {
      boatUpgradeTutorialShownRef.current = false;
    } else {
      rodUpgradeTutorialShownRef.current = false;
    }
    finishUpgradeTutorial(target);
    syncHudFromEngine();
  }, [displayBoatLevel, displayRodLevel, hud.coins, upgradeTutorialTarget]);

  useEffect(() => {
    const engine = engineRef.current;
    if (
      !engine ||
      introTutorialVisible ||
      ctaVisible ||
      gameOver ||
      upgradeTutorialTargetRef.current
    ) {
      return;
    }

    const currentCoins = Math.floor(engine.getState().score);
    const canActuallyUpgradeBoat = nextBoatCost !== null && currentCoins >= nextBoatCost;
    const canActuallyUpgradeRod = nextRodCost !== null && currentCoins >= nextRodCost;

    if (canActuallyUpgradeBoat && displayBoatLevel < 3 && !boatUpgradeTutorialShownRef.current) {
      boatUpgradeTutorialShownRef.current = true;
      showUpgradeTutorial("boat");
      return;
    }

    if (canActuallyUpgradeRod && displayRodLevel < 3 && !rodUpgradeTutorialShownRef.current) {
      rodUpgradeTutorialShownRef.current = true;
      showUpgradeTutorial("rod");
    }
  }, [
    ctaVisible,
    displayBoatLevel,
    displayRodLevel,
    gameOver,
    hud.coins,
    introTutorialVisible,
    nextBoatCost,
    nextRodCost,
  ]);

  const seamlessBackground = `linear-gradient(180deg, ${PLAYABLE_BACKGROUND_THEME.skyTop} 0%, ${PLAYABLE_BACKGROUND_THEME.skyBottom} 25%, ${PLAYABLE_BACKGROUND_THEME.seaTop} 25%, ${PLAYABLE_BACKGROUND_THEME.seaBottom} 97.5%, rgba(255,240,180,0.5) 97.5%, rgba(26,15,10,0.8) 98%, rgba(26,15,10,0.8) 100%)`;
  const playableViewportStyle: CSSProperties = isDesktopBrowserPreview
    ? {
        position: "absolute",
        left: "50%",
        top: "50%",
        width: "min(430px, calc(100vw - 24px), calc((100vh - 24px) * 9 / 16))",
        aspectRatio: "9 / 16",
        transform: "translate(-50%, -50%)",
        borderRadius: 28,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.16)",
        boxShadow: "0 28px 60px rgba(2, 6, 23, 0.42)",
        background: "transparent",
      }
    : {
        position: "absolute",
        inset: 0,
        borderRadius: 0,
        overflow: "hidden",
        boxShadow: "none",
        border: "none",
        background: "transparent",
      };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        boxSizing: "border-box",
        background: seamlessBackground,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          background: seamlessBackground,
          filter: introTutorialVisible ? "blur(12px) brightness(0.78) saturate(0.82)" : "none",
          transform: introTutorialVisible ? "scale(1.04)" : "none",
          transition: "filter 140ms ease-out, transform 140ms ease-out",
        }}
      />
      <div
        style={{
          ...playableViewportStyle,
          zIndex: 1,
        }}
      >
        <canvas
          ref={backgroundCanvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
            zIndex: 0,
            filter: introTutorialVisible ? "blur(12px) brightness(0.78) saturate(0.82)" : "none",
            transition: "filter 140ms ease-out",
          }}
        />
        <canvas
          ref={mainCanvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
            zIndex: 1,
            touchAction: "none",
            filter: introTutorialVisible ? "blur(12px) brightness(0.78) saturate(0.82)" : "none",
            transition: "filter 140ms ease-out",
          }}
        />

        {upgradeTutorialTarget ? (
          <UpgradeTutorialOverlay target={upgradeTutorialTarget} />
        ) : null}

        {!introTutorialVisible ? (
          <AdHUD
            coins={hud.coins}
            boatLevel={displayBoatLevel}
            rodLevel={displayRodLevel}
            nextBoatCost={nextBoatCost}
            nextRodCost={nextRodCost}
            canUpgradeBoat={canUpgradeBoat}
            canUpgradeRod={canUpgradeRod}
            onBoatUpgrade={handleBoatUpgrade}
            onRodUpgrade={handleRodUpgrade}
            upgradeTutorialTarget={upgradeTutorialTarget}
          />
        ) : null}

        {introTutorialVisible ? <IntroTutorialOverlay /> : null}

        {gameOver ? (
          <GameOverOverlay
            scenario={gameOver.scenario}
            title={gameOver.title}
            message={gameOver.message}
            artSrc={gameOver.artSrc}
            accentTop={PLAYABLE_BACKGROUND_THEME.skyTop}
            accentBottom={PLAYABLE_BACKGROUND_THEME.skyBottom}
            seaColor={PLAYABLE_BACKGROUND_THEME.seaTop}
          />
        ) : null}

        {ctaVisible ? (
          <CTAOverlay
            headline="Kayıkçının Küreği"
            ctaLabel="Şimdi İndir"
            onDownload={openStoreFromCta}
          />
        ) : null}
      </div>
    </div>
  );
}
