import React, { useState } from 'react';
import { X, Star, Shield, Gift, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { t } from '@/lib/i18n';

export type BoosterType = 'harpoon' | 'net' | 'tnt' | 'anchor';

export interface PurchasePackage {
    type: 'all' | 'single';
    amount: number;
    cost: number; // in USD
    currency?: 'usd';
}

interface BoosterPurchaseModalProps {
    isOpen: boolean;
    onClose: () => void;
    boosterType: BoosterType;
    onPurchase: (pkg: PurchasePackage) => boolean | Promise<boolean>;
    priceLabels?: {
        single?: string;
        epicPack?: string;
        megaPack?: string;
    };
}

export function BoosterPurchaseModal({
    isOpen,
    onClose,
    boosterType,
    onPurchase,
    priceLabels,
}: BoosterPurchaseModalProps) {
    const [showInfo, setShowInfo] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const safeTop = "env(safe-area-inset-top, 0px)";
    const safeRight = "env(safe-area-inset-right, 0px)";
    const safeBottom = "env(safe-area-inset-bottom, 0px)";
    const safeLeft = "env(safe-area-inset-left, 0px)";

    if (!isOpen) return null;

    const displayPriceLabels = {
        single: priceLabels?.single ?? '$0.99',
        epicPack: priceLabels?.epicPack ?? '$3.99',
        megaPack: priceLabels?.megaPack ?? '$7.99',
    };

    // Dynamic config using t()
    const activeConfig = {
        harpoon: { 
            imageSrc: '/assets/boosters/harpoon.png', 
            label: t('common.harpoon', 'Harpoon'), 
            phrase: t('ui.boosters.harpoon.phrase', 'Spear those stubborn catches effortlessly!') 
        },
        net: { 
            imageSrc: '/assets/boosters/net.png', 
            label: t('common.net', 'Net'), 
            phrase: t('ui.boosters.net.phrase', 'Scoop up everything in your path!') 
        },
        tnt: { 
            imageSrc: '/assets/boosters/tnt.png', 
            label: t('common.tnt', 'TNT'), 
            phrase: t('ui.boosters.tnt.phrase', 'Clear the seabed with an explosive blast!') 
        },
        anchor: { 
            imageSrc: '/assets/boosters/the_anchor.png', 
            label: t('common.anchor_booster', 'Anchor'), 
            phrase: t('ui.boosters.anchor.phrase', 'Freeze time and grab what you want!') 
        }
    }[boosterType];

    const infoMap = {
        harpoon: {
            title: t('common.harpoon', 'Harpoon'),
            summary: t('ui.boosters.harpoon.summary', 'Fires a straight spear to grab a single target instantly.'),
            usage: (t('ui.boosters.harpoon.usage', []) as string[]),
            tips: (t('ui.boosters.harpoon.tips', []) as string[])
        },
        net: {
            title: t('common.net', 'Net'),
            summary: t('ui.boosters.net.summary', 'Casts a wide net that gathers multiple fish in its radius.'),
            usage: (t('ui.boosters.net.usage', []) as string[]),
            tips: (t('ui.boosters.net.tips', []) as string[])
        },
        tnt: {
            title: t('common.tnt', 'TNT'),
            summary: t('ui.boosters.tnt.summary', 'Detonates a 3x3 area to clear obstacles and grab loot.'),
            usage: (t('ui.boosters.tnt.usage', []) as string[]),
            tips: (t('ui.boosters.tnt.tips', []) as string[])
        },
        anchor: {
            title: t('common.anchor_booster', 'Anchor'),
            summary: t('ui.boosters.anchor.summary', 'Freezes time briefly so you can aim and collect safely.'),
            usage: (t('ui.boosters.anchor.usage', []) as string[]),
            tips: (t('ui.boosters.anchor.tips', []) as string[])
        }
    };

    const handleBuy = async (pkg: PurchasePackage) => {
        if (isProcessing) return;
        setIsProcessing(true);
        try {
            const purchased = await onPurchase(pkg);
            if (purchased) {
                onClose();
            }
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-[520] flex items-center justify-center animate-in fade-in duration-300"
            style={{
                paddingTop: `calc(${safeTop} + 16px)`,
                paddingRight: `calc(${safeRight} + 16px)`,
                paddingBottom: `calc(${safeBottom} + 16px)`,
                paddingLeft: `calc(${safeLeft} + 16px)`,
            }}
        >
            <div
                className="bg-black rounded-[32px] w-full max-w-sm p-6 shadow-2xl flex flex-col gap-6 border-4 border-yellow-500/80 relative overflow-hidden"
                style={{
                    maxHeight: `calc(100dvh - ${safeTop} - ${safeBottom} - 32px)`,
                    overflowY: "auto",
                }}
            >
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-yellow-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-yellow-600/20 rounded-full blur-3xl pointer-events-none" />

                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 z-10 flex h-14 w-14 items-center justify-center rounded-full"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/70 p-2 text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-700">
                        <X className="w-6 h-6" />
                    </span>
                </button>

                <div className="flex flex-col items-center text-center mt-2 relative z-10">
                    <button
                        onClick={() => setShowInfo(true)}
                        className="absolute left-0 top-0 p-2 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/20 transition-colors"
                    >
                        <Info className="w-4 h-4" />
                    </button>
                    <div className="w-40 h-40 flex items-center justify-center mb-4 relative">
                        <img src={activeConfig.imageSrc} alt={activeConfig.label} className="w-40 h-40 object-contain filter drop-shadow-xl relative z-10 scale-125" />
                    </div>
                    <h2 className="text-3xl font-display font-extrabold text-yellow-500 tracking-tight text-shadow-sm">
                        {t('ui.boosters.out_of', 'Out of {booster}?', { booster: activeConfig.label })}
                    </h2>
                    <p className="text-yellow-100/80 text-sm mt-2 font-medium">{activeConfig.phrase}</p>
                </div>

                <div className="flex flex-col gap-3 relative z-10">
                    <button
                        onClick={() => void handleBuy({ type: 'all', amount: 5, cost: 7.99, currency: 'usd' })}
                        disabled={isProcessing}
                        className="group relative flex items-center justify-between bg-gradient-to-r from-yellow-300 to-yellow-500 p-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg hover:shadow-yellow-500/40 border border-yellow-200/50 overflow-hidden"
                    >
                        <div className="absolute top-2 right-2 rounded-full bg-black/80 px-2 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-yellow-200">
                            {t('common.best_value', 'BEST VALUE')}
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                        <div className="flex items-center gap-3">
                            <div className="bg-black/20 p-2 rounded-xl backdrop-blur-sm">
                                <Gift className="w-6 h-6 text-yellow-900" />
                            </div>
                            <div className="text-left flex flex-col">
                                <span className="font-bold text-yellow-900 text-lg leading-tight">{t('ui.boosters.mega_pack', 'Mega Pack')}</span>
                                <span className="text-yellow-900/80 text-xs font-bold">{t('ui.boosters.all_boosters', '5x ALL Boosters', { amount: 5 })}</span>
                            </div>
                        </div>
                        <div className="bg-yellow-900 text-yellow-400 font-extrabold px-3 py-1.5 rounded-lg shadow-sm border border-yellow-700/50">
                            {displayPriceLabels.megaPack}
                        </div>
                    </button>

                    <button
                        onClick={() => void handleBuy({ type: 'all', amount: 2, cost: 3.99, currency: 'usd' })}
                        disabled={isProcessing}
                        className="group relative flex items-center justify-between bg-gradient-to-r from-amber-600 to-amber-700 p-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg border border-amber-400/30"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-black/20 p-2 rounded-xl backdrop-blur-sm">
                                <Shield className="w-6 h-6 text-yellow-100" />
                            </div>
                            <div className="text-left flex flex-col">
                                <span className="font-bold text-yellow-100 text-lg leading-tight">{t('ui.boosters.epic_pack', 'Epic Pack')}</span>
                                <span className="text-yellow-200/80 text-xs font-bold">{t('ui.boosters.all_boosters', '2x ALL Boosters', { amount: 2 })}</span>
                            </div>
                        </div>
                        <div className="bg-yellow-900 text-yellow-500 font-extrabold px-3 py-1.5 rounded-lg shadow-sm border border-yellow-700/50">
                            {displayPriceLabels.epicPack}
                        </div>
                    </button>

                    <div className="grid grid-cols-1 gap-3 mt-1">
                        <button
                            onClick={() => void handleBuy({ type: 'single', amount: 1, cost: 0.99, currency: 'usd' })}
                            disabled={isProcessing}
                            className="group relative flex items-center justify-between bg-gradient-to-r from-red-600 to-rose-700 p-4 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg border border-red-300/25 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                            <div className="flex items-center gap-3">
                                <div className="bg-black/20 p-2 rounded-xl backdrop-blur-sm">
                                    <Star className="w-6 h-6 text-red-100" />
                                </div>
                                <div className="text-left flex flex-col">
                                    <span className="font-bold text-red-50 text-lg leading-tight">{t('ui.boosters.single_booster', '1x {booster}', { amount: 1, booster: activeConfig.label })}</span>
                                    <span className="text-red-100/80 text-xs font-bold">{t('ui.boosters.single_pick', 'Single Booster')}</span>
                                </div>
                            </div>
                            <div className="bg-red-950 text-red-200 font-extrabold px-3 py-1.5 rounded-lg shadow-sm border border-red-400/30">
                                {displayPriceLabels.single}
                            </div>
                        </button>
                    </div>
                </div>
            </div>
            {showInfo && (
                <div
                    className="fixed inset-0 z-[530] bg-black/80 backdrop-blur-sm flex items-center justify-center"
                    style={{
                        paddingTop: `calc(${safeTop} + 16px)`,
                        paddingRight: `calc(${safeRight} + 16px)`,
                        paddingBottom: `calc(${safeBottom} + 16px)`,
                        paddingLeft: `calc(${safeLeft} + 16px)`,
                    }}
                >
                    <div
                        className="bg-black rounded-[32px] w-full max-w-sm p-6 shadow-2xl flex flex-col gap-5 border-4 border-yellow-500/80 relative overflow-hidden"
                        style={{
                            maxHeight: `calc(100dvh - ${safeTop} - ${safeBottom} - 32px)`,
                            overflowY: "auto",
                        }}
                    >
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-yellow-500/20 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-yellow-600/20 rounded-full blur-3xl pointer-events-none" />

                        <button
                            onClick={() => setShowInfo(false)}
                            className="absolute top-2 right-2 z-10 flex h-14 w-14 items-center justify-center rounded-full"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/70 p-2 text-slate-300 transition-all hover:bg-white/10 hover:text-white">
                                <X className="w-6 h-6" />
                            </span>
                        </button>

                        <div className="flex items-center gap-3 relative z-10">
                            <img src={activeConfig.imageSrc} alt={activeConfig.label} className="w-12 h-12 object-contain drop-shadow-md" />
                            <div>
                                <div className="text-yellow-400 font-bold text-xl">{infoMap[boosterType].title}</div>
                                <div className="text-yellow-100/80 text-sm">{infoMap[boosterType].summary}</div>
                            </div>
                        </div>

                        <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-left text-sm text-slate-100/90">
                            <div className="font-bold text-yellow-300 mb-2">{t('ui.boosters.how_it_works', 'How it works')}</div>
                            <ul className="list-disc pl-5 space-y-1">
                                {infoMap[boosterType].usage.map(line => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-left text-sm text-slate-100/90">
                            <div className="font-bold text-yellow-300 mb-2">{t('ui.boosters.tips', 'Tips')}</div>
                            <ul className="list-disc pl-5 space-y-1">
                                {infoMap[boosterType].tips.map(line => (
                                    <li key={line}>{line}</li>
                                ))}
                            </ul>
                        </div>

                        <Button
                            onClick={() => setShowInfo(false)}
                            className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
                        >
                            {t('common.close', 'Close')}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
