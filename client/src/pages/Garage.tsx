import { useState, useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight, Check, Home as HomeIcon } from "lucide-react";
import {
  VEHICLES,
  getEffectiveStats,
  type VehicleData,
} from "@/game/vehicles";
import {
  getPermanentCoins,
  setPermanentCoins,
  getActiveVehicleId,
  setActiveVehicleId,
  isVehicleOwned,
  buyVehicle,
  isStoOwned,
  buySto,
  isRodOwned,
  buyRod,
  getStoFlags,
  getRodFlags,
  getPassCards,
  addPassCards,
} from "@/game/storage";
import { GoldDoubloonShopModal } from "@/components/GoldDoubloonShopModal";
import { PassCardPurchaseModal } from "@/components/PassCardPurchaseModal";
import { BoatUnlockModal } from "@/components/BoatUnlockModal";
import { GarageTutorialManager } from "@/game/GarageTutorialManager";
import { preloadStageBackgrounds } from "@/game/levelNames";
import { toast } from "@/hooks/use-toast";
import { getRevenueCatPriceLabel, useRevenueCatPriceCatalog } from "@/hooks/useRevenueCatPriceCatalog";
import { t } from "@/lib/i18n";
import { AudioManager } from "@/managers/AudioManager";
import { revenueCatService } from "@/services/RevenueCatService";
import {
  getRevenueCatGoldOfferingId,
  getRevenueCatPassOfferingId,
  hasProcessedRevenueCatTransaction,
  markRevenueCatTransactionProcessed,
} from "@/services/RevenueCatCatalog";

interface GarageProps {
  onStartFishing: (vehicleId: string) => void;
}

const FULL_UPGRADE_FLAGS = [1, 1, 1, 1, 1];
const GARAGE_STAT_LIMITS = VEHICLES.reduce(
  (acc, vehicle) => {
    const stats = getEffectiveStats(vehicle, FULL_UPGRADE_FLAGS, FULL_UPGRADE_FLAGS);
    return {
      storage: Math.max(acc.storage, stats.storage),
      swing: Math.max(acc.swing, stats.swingSpeed),
      depth: Math.max(acc.depth, stats.hookDepth),
      attempts: Math.max(acc.attempts, stats.castAttempts),
    };
  },
  { storage: 0, swing: 0, depth: 0, attempts: 0 },
);

export default function Garage({ onStartFishing }: GarageProps) {
  const [vehicleIdx, setVehicleIdx] = useState(() => {
    const id = getActiveVehicleId();
    const idx = VEHICLES.findIndex(v => v.id === id);
    return idx >= 0 ? idx : 0;
  });
  const [showVehicleStory, setShowVehicleStory] = useState(false);
  const [showNewUnlockAnimation, setShowNewUnlockAnimation] = useState(false);
  const [pCoins, setPCoins] = useState(getPermanentCoins);
  const [passCards, setPassCardsState] = useState(() => getPassCards());
  const [showPassCardPurchase, setShowPassCardPurchase] = useState(false);
  const [animatingCoin, setAnimatingCoin] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [upgradeFlash, setUpgradeFlash] = useState<string | null>(null);
  const [slideDir, setSlideDir] = useState<'left' | 'right' | null>(null);
  const [showIap, setShowIap] = useState(false);
  const [, setIapTitle] = useState('');
  const coinDisplayRef = useRef(pCoins);
  const animFrameRef = useRef<number | null>(null);
  const bubblesRef = useRef<Array<{ id: number; x: number; y: number; size: number; speed: number; opacity: number }>>([]);
  const bubblesCanvasRef = useRef<HTMLCanvasElement>(null);
  const pendingPurchaseRef = useRef<null | (() => void)>(null);
  const isNativePlatform = Capacitor.getPlatform() === "ios";
  const revenueCatPriceCatalog = useRevenueCatPriceCatalog();
  const goldPriceLabels = {
    castaway: getRevenueCatPriceLabel(revenueCatPriceCatalog, "gold_doubloon_280", "$0.99"),
    sailor: getRevenueCatPriceLabel(revenueCatPriceCatalog, "gold_doubloon_1.6k", "$4.99"),
    captain: getRevenueCatPriceLabel(revenueCatPriceCatalog, "gold_doubloon_3.5k", "$9.99"),
    admiral: getRevenueCatPriceLabel(revenueCatPriceCatalog, "gold_doubloon_8.5k", "$19.99"),
    poseidon: getRevenueCatPriceLabel(revenueCatPriceCatalog, "gold_doubloon_22k", "$49.99"),
    legend: getRevenueCatPriceLabel(revenueCatPriceCatalog, "gold_doubloon_50k", "$99.99"),
  };
  const passCardPriceLabels = {
    sailor: getRevenueCatPriceLabel(revenueCatPriceCatalog, "sailors_pass", "$1.99"),
    voyager: getRevenueCatPriceLabel(revenueCatPriceCatalog, "voyagers_bundle", "$6.99"),
    captain: getRevenueCatPriceLabel(revenueCatPriceCatalog, "captains_vault", "$12.99"),
  };

  const vehicle = VEHICLES[vehicleIdx];

  // Refresh coins from storage periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const stored = getPermanentCoins();
      const storedPasses = getPassCards();
      
      if (stored !== coinDisplayRef.current) {
        if (stored > coinDisplayRef.current) {
          setAnimatingCoin(true);
          setTimeout(() => setAnimatingCoin(false), 400);
        }
        coinDisplayRef.current = stored;
        setPCoins(stored);
      }

      if (storedPasses !== passCards) {
        setPassCardsState(storedPasses);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [passCards]);

  useEffect(() => {
    preloadStageBackgrounds();
  }, []);

  // Persist active vehicle
  useEffect(() => {
    setActiveVehicleId(vehicle.id);
  }, [vehicle.id]);

  // Ambient bubbles animation
  useEffect(() => {
    const canvas = bubblesCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Init bubbles
    bubblesRef.current = Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 400,
      y: Math.random() * 700 + 700,
      size: 2 + Math.random() * 3,
      speed: 0.15 + Math.random() * 0.3,
      opacity: 0.1 + Math.random() * 0.25,
    }));

    let running = true;
    const animate = () => {
      if (!running) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bubblesRef.current.forEach(b => {
        b.y -= b.speed;
        if (b.y < -10) {
          b.y = canvas.height + 10;
          b.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(100,200,255,${b.opacity})`;
        ctx.fill();
      });
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const ownedSto = getStoFlags(vehicle.id);
  const ownedRod = getRodFlags(vehicle.id);
  const owned = isVehicleOwned(vehicle.id);
  const stats = getEffectiveStats(vehicle, ownedSto.map(Number), ownedRod.map(Number));
  const storyParagraphs = [
    t(`vehicles.${vehicle.id}.lore`, `${vehicle.captain} and ${vehicle.name} always return with a story the harbor remembers.`),
  ];

  // Max stat values for bar percentages
  const MAX_STORAGE = GARAGE_STAT_LIMITS.storage;
  const MAX_SWING = GARAGE_STAT_LIMITS.swing;
  const MAX_DEPTH = GARAGE_STAT_LIMITS.depth;
  const MAX_ATTEMPTS = GARAGE_STAT_LIMITS.attempts;

  const navigate = (dir: 'left' | 'right') => {
    const next = dir === 'right'
      ? (vehicleIdx + 1) % VEHICLES.length
      : (vehicleIdx - 1 + VEHICLES.length) % VEHICLES.length;
    setSlideDir(dir);
    setIsSliding(true);
    setTimeout(() => {
      setVehicleIdx(next);
      setIsSliding(false);
      setSlideDir(null);
    }, 180);
  };

  const handleBuySto = (levelIdx: number) => {
    const upg = vehicle.storageUpgrades[levelIdx];
    if (!upg) return;
    const n = (levelIdx + 1) as 1 | 2 | 3 | 4 | 5;
    if (isStoOwned(vehicle.id, n)) return;
    buySto(vehicle.id, n);
    setUpgradeFlash(`sto_${n}`);
    setTimeout(() => setUpgradeFlash(null), 600);
  };

  const handleBuyRod = (levelIdx: number) => {
    const upg = vehicle.rodUpgrades[levelIdx];
    if (!upg) return;
    const n = (levelIdx + 1) as 1 | 2 | 3 | 4 | 5;
    if (isRodOwned(vehicle.id, n)) return;
    buyRod(vehicle.id, n);
    setUpgradeFlash(`rod_${n}`);
    setTimeout(() => setUpgradeFlash(null), 600);
  };

  const handleBuyVehicle = () => {
    if (owned) return;
    buyVehicle(vehicle.id);
    setUpgradeFlash('vehicle');
    setShowNewUnlockAnimation(true);
    setShowVehicleStory(true);
    setTimeout(() => setUpgradeFlash(null), 800);
  };

  const handleStart = () => {
    if (!owned) return;
    onStartFishing(vehicle.id);
  };

  const formatCoins = (n: number) => n.toLocaleString();
  const nextStoIndex = vehicle.storageUpgrades.findIndex((_, i) => !isStoOwned(vehicle.id, (i + 1) as 1 | 2 | 3 | 4 | 5));
  const nextRodIndex = vehicle.rodUpgrades.findIndex((_, i) => !isRodOwned(vehicle.id, (i + 1) as 1 | 2 | 3 | 4 | 5));
  const nextStoLevel = nextStoIndex >= 0 ? nextStoIndex + 1 : null;
  const nextRodLevel = nextRodIndex >= 0 ? nextRodIndex + 1 : null;
  const nextStoUpgrade = nextStoIndex >= 0 ? vehicle.storageUpgrades[nextStoIndex] : null;
  const nextRodUpgrade = nextRodIndex >= 0 ? vehicle.rodUpgrades[nextRodIndex] : null;

  const attemptPurchase = (cost: number, action: () => void, title: string) => {
    if (pCoins >= cost) {
      const newCoins = pCoins - cost;
      setPermanentCoins(newCoins);
      setPCoins(newCoins);
      action();
      return;
    }
    pendingPurchaseRef.current = action;
    setIapTitle(title);
    setShowIap(true);
  };

  const grantPermanentDoubloons = (amount: number) => {
    const next = getPermanentCoins() + Math.max(0, Math.floor(amount));
    setPermanentCoins(next);
    setPCoins(next);
    return next;
  };

  const handleGoldPurchase = async (amount: number): Promise<boolean> => {
    if (!isNativePlatform) {
      grantPermanentDoubloons(amount);
      return true;
    }

    const offeringId = getRevenueCatGoldOfferingId(amount);
    if (!offeringId) return false;

    try {
      await revenueCatService.initialize();
      const result = await revenueCatService.purchaseOffering(offeringId);
      if (result.cancelled) return false;

      const transactionId = result.transaction.transactionIdentifier;
      if (!hasProcessedRevenueCatTransaction(transactionId)) {
        grantPermanentDoubloons(amount);
        markRevenueCatTransactionProcessed(transactionId);
      }

      window.dispatchEvent(new Event("storage"));
      return true;
    } catch (error) {
      console.error("Garage gold purchase failed", error);
      toast({
        title: t("ui.purchase_failed", "Purchase Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: "destructive",
      });
      return false;
    }
  };

  const handlePassCardPurchase = async (amount: number): Promise<boolean> => {
    if (!isNativePlatform) {
      addPassCards(amount);
      setPassCardsState(getPassCards());
      return true;
    }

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

      window.dispatchEvent(new Event("storage"));
      return true;
    } catch (error) {
      console.error("Garage pass card purchase failed", error);
      toast({
        title: t("ui.purchase_failed", "Purchase Failed"),
        description: t("ui.purchase_failed_try_again", "The purchase could not be completed. Please try again."),
        variant: "destructive",
      });
      return false;
    }
  };

  // ── Garage Spotlight Tutorial ──
  useEffect(() => {
    // Only t2 exists for t1 next boat purchase
    const skiff = VEHICLES.find(v => v.id === 't2');
    const rodCost = nextRodUpgrade?.cost || 0;
    const stoCost = nextStoUpgrade?.cost || 0;
    const boatCost = skiff?.unlockCost || 0;

    const manager = new GarageTutorialManager(
      pCoins,
      rodCost,
      stoCost,
      boatCost,
      vehicle.id
    );

    return () => manager.cleanup();
  }, [pCoins, vehicle.id, nextRodIndex, nextStoIndex]);

  return (
    <div
      className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0D1B4B 0%, #001A33 100%)' }}
      onClickCapture={(event) => {
        const target = event.target as HTMLElement | null;
        if (target?.closest('button, a, [data-click-sfx="true"]')) {
          AudioManager.getInstance().playSfx('click');
        }
      }}
    >
      {/* Bubbles canvas */}
      <canvas
        ref={bubblesCanvasRef}
        width={400}
        height={800}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.6 }}
      />

      {/* Caustic overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 30% 70%, rgba(0,188,212,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(0,150,200,0.04) 0%, transparent 50%)',
        }}
      />

      <div className="relative flex h-full w-full max-w-[450px] max-h-[800px] flex-col overflow-y-auto md:max-h-none md:max-w-[1100px] md:grid md:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] md:grid-rows-[auto_auto_auto_auto_auto] md:gap-x-6 md:gap-y-4 md:px-6 md:pb-8 md:pt-4">

        {/* ── Top bar: permanent coins ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5 md:col-span-2 md:px-0 md:pb-1 md:pt-0">
          <div className="flex items-center gap-3">
            <Link href="/">
              <button className="p-2 rounded-xl bg-[#0A2540]/60 border border-cyan-400/20 text-cyan-300 hover:bg-cyan-900/30 transition-colors">
                <HomeIcon className="w-5 h-5" />
              </button>
            </Link>
            {/* Gold Doubloon Counter */}
              <button 
              onClick={() => {
                setIapTitle(t("ui.premium_store.gold_shop_title", "Gold Doubloon Shop"));
                setShowIap(true);
              }}
              className={`flex items-center gap-2 bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900/40 border border-amber-500/40 rounded-2xl px-4 py-2 shadow-lg hover:scale-105 active:scale-95 transition-all ${animatingCoin ? 'scale-110' : 'scale-100'}`}
            >
              <img src="/assets/environment/gold_doubloon.png" alt="Gold Doubloon" className="w-6 h-6 object-contain" style={{ filter: 'drop-shadow(0 0 4px rgba(255,215,0,0.7))' }} />
              <span className="text-white font-bold text-base">{formatCoins(pCoins)}</span>
              <div className="bg-amber-500 rounded-full p-0.5 text-black">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              </div>
            </button>
            
            {/* Pass Card Counter */}
            <button 
              onClick={() => setShowPassCardPurchase(true)}
              className="flex items-center gap-2 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900/40 border border-blue-500/40 rounded-2xl px-4 py-2 shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <img src="/assets/pass_card.png" alt="Pass Card" className="w-5 h-6 object-contain drop-shadow-md" />
              <span className="text-white font-bold text-base">{passCards}</span>
              <div className="bg-blue-500 rounded-full p-0.5 text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              </div>
            </button>
          </div>
        </div>

        {/* ── Vehicle selector ── */}
        <div className="flex items-center justify-between px-4 py-1 md:col-span-2 md:px-0 md:py-0">
          <button onClick={() => navigate('left')} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <div className="text-center">
            <div className="text-white font-display text-xl tracking-wide leading-tight">{vehicle.name}</div>
            <div className="text-cyan-300 text-sm font-display tracking-wider">{vehicle.captain}</div>
          </div>
          <button id="next-boat-btn" onClick={() => navigate('right')} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* ── Vehicle sprite card ── */}
        <button
          type="button"
          onClick={() => setShowVehicleStory(true)}
          className="mx-4 mt-1 flex w-auto flex-col items-center justify-center rounded-2xl px-2 py-4 transition-transform hover:scale-[1.01] active:scale-[0.99] md:mx-0 md:mt-0 md:min-h-[420px] md:px-6 md:py-8"
          style={{ background: '#0A2540', border: '1px solid rgba(100,200,255,0.2)' }}
        >
          <div
            className={`transition-all duration-180 ${isSliding ? (slideDir === 'right' ? 'translate-x-8 opacity-0' : '-translate-x-8 opacity-0') : 'translate-x-0 opacity-100'}`}
            style={{ transition: 'all 0.18s ease-out' }}
          >
            <BobbingSprite vehicleFile={vehicle.file} vehicleName={vehicle.name} />
          </div>
          <div className="text-white font-display text-base mt-1 tracking-wide">{vehicle.name}</div>
          <div className="text-cyan-300 text-sm font-display tracking-wider">{vehicle.captain}</div>
        </button>

        {/* ── Stats panel ── */}
        <div className="mx-4 mt-3 rounded-2xl border border-white/5 bg-[#081c30]/60 p-3 md:mx-0 md:mt-0 md:self-start md:p-4">
          <div className="text-cyan-200 font-bold text-xs mb-2 uppercase tracking-wide">{t('garage.current_stats', 'Current Effective Stats')}</div>
          <StatBar label={t('garage.storage', 'Storage')} value={`${stats.storage} kg`} pct={stats.storage / MAX_STORAGE} flash={upgradeFlash?.startsWith('sto')} />
          <StatBar label={t('garage.swing', 'Swing')} value={stats.swingSpeed.toFixed(3)} pct={stats.swingSpeed / MAX_SWING} flash={upgradeFlash?.startsWith('rod')} />
          <StatBar label={t('garage.depth', 'Depth')} value={`${stats.hookDepth.toFixed(0)}%`} pct={stats.hookDepth / MAX_DEPTH} flash={upgradeFlash?.startsWith('rod')} />
          <StatBar label={t('garage.casts', 'Casts')} value={`${stats.castAttempts}`} pct={stats.castAttempts / MAX_ATTEMPTS} flash={upgradeFlash?.startsWith('rod')} />
          <StatBar label={t('garage.coral', 'Coral')} value={`${stats.coralProtection.toFixed(0)}%`} pct={stats.coralProtection / 100} flash={upgradeFlash?.startsWith('rod')} />
        </div>

        {/* ── Upgrade buttons ── */}
        <div className="mx-4 mt-3 grid grid-cols-2 gap-2 md:mx-0 md:mt-0 md:self-start">
          <button
            onClick={() => {
              if (nextStoIndex < 0 || !nextStoUpgrade) return;
              attemptPurchase(nextStoUpgrade.cost, () => handleBuySto(nextStoIndex), `${t('common.storage_lv', 'Storage Lv{level}', { level: nextStoLevel || '' })}`);
            }}
            disabled={nextStoIndex < 0}
            className={`rounded-xl px-3 py-3 text-left border transition-all ${nextStoIndex >= 0
              ? 'bg-blue-700/30 border-blue-500/40 hover:bg-blue-600/40 hover:scale-[1.01] active:scale-[0.99]'
              : 'bg-green-800/20 border-green-600/30 text-green-300'
              }`}
            id="storage-upgrade-btn"
          >
            <div className="text-white text-sm font-bold">{nextStoLevel ? `${t('common.storage_lv', 'Storage Lv{level}', { level: nextStoLevel })}` : t('common.storage_max', 'Storage MAX')}</div>
            <div className="text-xs text-cyan-200 mt-1 flex items-center gap-1">{nextStoLevel && nextStoUpgrade ? <><img src="/assets/environment/gold_doubloon.png" alt="" className="w-3.5 h-3.5 object-contain inline" />{formatCoins(nextStoUpgrade.cost)}</> : t('garage.owned', 'Owned')}</div>
          </button>
          <button
            onClick={() => {
              if (nextRodIndex < 0 || !nextRodUpgrade) return;
              attemptPurchase(nextRodUpgrade.cost, () => handleBuyRod(nextRodIndex), `${t('common.rod_lv', 'Rod Lv{level}', { level: nextRodLevel || '' })}`);
            }}
            disabled={nextRodIndex < 0}
            className={`rounded-xl px-3 py-3 text-left border transition-all ${nextRodIndex >= 0
              ? 'bg-purple-700/30 border-purple-500/40 hover:bg-purple-600/40 hover:scale-[1.01] active:scale-[0.99]'
              : 'bg-green-800/20 border-green-600/30 text-green-300'
              }`}
            id="rod-upgrade-btn"
          >
            <div className="text-white text-sm font-bold">{nextRodLevel ? `${t('common.rod_lv', 'Rod Lv{level}', { level: nextRodLevel })}` : t('common.rod_max', 'Rod MAX')}</div>
            <div className="text-xs text-cyan-200 mt-1 flex items-center gap-1">{nextRodLevel && nextRodUpgrade ? <><img src="/assets/environment/gold_doubloon.png" alt="" className="w-3.5 h-3.5 object-contain inline" />{formatCoins(nextRodUpgrade.cost)}</> : t('garage.owned', 'Owned')}</div>
          </button>
        </div>

        {/* ── Vehicle status button ── */}
        <div className="mx-4 mt-3 md:mx-0 md:mt-0 md:self-start">
          <VehicleStatusButton
            vehicle={vehicle}
            owned={owned}
            flash={upgradeFlash === 'vehicle'}
            onBuy={() => {
              attemptPurchase(vehicle.unlockCost, () => {
                handleBuyVehicle();
              }, vehicle.name);
            }}
            costLabel={`${formatCoins(vehicle.unlockCost)}`}
            showDoubloonIcon={true}
            id="buy-boat-btn"
          />
        </div>

        {/* ── Start Fishing button ── */}
        <div className="mx-4 mb-6 mt-3 md:col-span-2 md:mx-0 md:mb-0 md:mt-2">
          <button
            disabled={!owned}
            onClick={handleStart}
            className={`w-full rounded-full py-5 text-xl font-bold tracking-wide transition-all ${owned
              ? 'bg-gradient-to-r from-teal-500 to-cyan-400 text-white shadow-lg shadow-teal-500/30 hover:scale-[1.02] active:scale-[0.98] animate-start-glow'
              : 'bg-slate-600 text-slate-400 cursor-not-allowed opacity-60'
              }`}
          >
            {t('garage.start_fishing', 'START FISHING →')}
          </button>
        </div>

        {showIap && (
           <GoldDoubloonShopModal
             isOpen={showIap}
             onClose={() => {
               setShowIap(false);
               pendingPurchaseRef.current = null;
             }}
             priceLabels={goldPriceLabels}
             onPurchase={(coins) => handleGoldPurchase(coins)}
           />
         )}

        {showPassCardPurchase && (
          <PassCardPurchaseModal
            onClose={() => setShowPassCardPurchase(false)}
            priceLabels={passCardPriceLabels}
            onPurchase={(amount) => handlePassCardPurchase(amount)}
          />
        )}

        {showVehicleStory && (
          <BoatUnlockModal
            isOpen={showVehicleStory}
            vehicle={vehicle}
            storyParagraphs={storyParagraphs}
            isNewUnlock={showNewUnlockAnimation}
            onClose={() => {
              setShowVehicleStory(false);
              setShowNewUnlockAnimation(false);
            }}
          />
        )}
      </div>


      <style>{`
        @keyframes startGlow {
          0%, 100% { box-shadow: 0 0 12px rgba(0,188,212,0.4), 0 0 24px rgba(0,188,212,0.2); transform: scale(1); }
          50% { box-shadow: 0 0 20px rgba(0,188,212,0.7), 0 0 40px rgba(0,188,212,0.35); transform: scale(1.02); }
        }
        .animate-start-glow { animation: startGlow 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function BobbingSprite({ vehicleFile, vehicleName }: { vehicleFile: string; vehicleName: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const imageSrc = `/assets/fisherman_and_boat/${vehicleFile}`;
  const [isImageReady, setIsImageReady] = useState(false);

  useEffect(() => {
    let frame: number;
    let t = 0;
    const animate = () => {
      t += 0.04;
      if (imgRef.current) {
        imgRef.current.style.transform = `translateY(${Math.sin(t) * 3}px)`;
      }
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsImageReady(false);

    const probe = new Image();
    probe.decoding = "async";
    if ("fetchPriority" in probe) {
      (probe as HTMLImageElement & { fetchPriority?: "high" }).fetchPriority = "high";
    }

    const markReady = () => {
      if (!cancelled) {
        setIsImageReady(true);
      }
    };

    probe.onload = markReady;
    probe.onerror = markReady;
    probe.src = imageSrc;

    if (probe.complete) {
      markReady();
    }

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  return (
    <div className="flex min-h-[140px] min-w-[280px] items-center justify-center md:min-h-[260px] md:min-w-[460px]">
      <img
        ref={imgRef}
        src={imageSrc}
        alt={vehicleName}
        loading="eager"
        className={`max-h-[140px] max-w-[280px] object-contain transition-opacity duration-200 md:max-h-[260px] md:max-w-[460px] ${isImageReady ? "opacity-100" : "opacity-0"}`}
        style={{ imageRendering: 'auto' }}
        onLoad={() => setIsImageReady(true)}
        onError={(e) => {
          setIsImageReady(true);
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
    </div>
  );
}

function StatBar({ label, value, pct, flash }: { label: string; value: string; pct: number; flash?: boolean }) {
  const filled = Math.max(0, Math.min(1, pct));
  return (
    <div className={`flex items-center gap-2 mb-1.5 transition-all ${flash ? 'scale-105' : ''}`} style={{ transition: 'all 0.3s ease-out' }}>
      <span className="text-cyan-200 text-[11px] w-14 shrink-0">{label}</span>
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${filled * 100}%`,
            background: 'linear-gradient(90deg, #00BCD4, #00E5FF)',
            transition: 'width 0.3s ease-out',
          }}
        />
      </div>
      <span className="text-white text-[11px] w-16 text-right shrink-0">{value}</span>
    </div>
  );
}

function VehicleStatusButton({
  vehicle,
  owned,
  flash,
  onBuy,
  costLabel,
  showDoubloonIcon,
  id,
}: {
  vehicle: VehicleData;
  owned: boolean;
  flash: boolean;
  onBuy: () => void;
  costLabel: string;
  showDoubloonIcon?: boolean;
  id?: string;
}) {
  if (owned) {
    return (
      <div className={`w-full rounded-xl py-3 flex items-center justify-center gap-2 font-bold text-sm ${flash ? 'bg-green-500 text-white' : 'bg-green-800/30 border border-green-500/40 text-green-400'}`}>
        <Check className="w-5 h-5" /> {t('common.active', 'ACTIVE')}
      </div>
    );
  }
  return (
    <button
      id={id}
      onClick={onBuy}
      className={`w-full rounded-xl py-3 flex items-center justify-center gap-2 font-bold text-sm transition-all ${'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:scale-[1.02] active:scale-[0.98] shadow-md'
        }`}
    >
      <span className="hidden boat-name">{vehicle.name}</span>
      {showDoubloonIcon && (
        <img src="/assets/environment/gold_doubloon.png" alt="" className="w-4 h-4 object-contain" style={{ filter: 'drop-shadow(0 0 3px rgba(255,215,0,0.8))' }} />
      )}
      {costLabel} — {t('common.buy', 'BUY')}
    </button>
  );
}
