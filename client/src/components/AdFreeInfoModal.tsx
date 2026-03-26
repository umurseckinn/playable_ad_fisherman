import { ShieldCheck, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AutoShrinkText } from "@/components/ui/AutoShrinkText";
import { t } from "@/lib/i18n";

interface AdFreeInfoModalProps {
  isOpen: boolean;
  isOwned: boolean;
  onClose: () => void;
  onPurchaseMonthly: () => void | Promise<void>;
  onPurchaseYearly: () => void | Promise<void>;
  monthlyPriceLabel?: string;
  monthlyPlanLabel?: string;
  yearlyPlanLabel?: string;
}

function FeatureRow({ title, description }: { title: string; description: string }) {
  return (
    <div
      className="rounded-[18px] border px-4 py-3 text-left"
      style={{
        borderColor: "rgba(250,204,21,0.22)",
        background: "linear-gradient(180deg, rgba(10,10,10,0.92), rgba(24,24,24,0.96))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
      }}
    >
      <div className="text-[11px] font-black uppercase tracking-[0.16em] text-amber-300">
        {title}
      </div>
      <p className="mt-1 text-sm font-semibold leading-5 text-amber-50">{description}</p>
    </div>
  );
}

export function AdFreeInfoModal({
  isOpen,
  isOwned,
  onClose,
  onPurchaseMonthly,
  onPurchaseYearly,
  monthlyPriceLabel,
  monthlyPlanLabel,
  yearlyPlanLabel,
}: AdFreeInfoModalProps) {
  if (!isOpen) return null;
  const [isProcessing, setIsProcessing] = useState(false);
  const openExternalDocument = (url: string) => {
    const popup = window.open(url, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.assign(url);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[700] flex items-center justify-center bg-slate-950/70 backdrop-blur-md"
      style={{
        paddingTop: "max(20px, calc(env(safe-area-inset-top) + 20px))",
        paddingRight: "max(16px, calc(env(safe-area-inset-right) + 16px))",
        paddingBottom: "max(20px, calc(env(safe-area-inset-bottom) + 20px))",
        paddingLeft: "max(16px, calc(env(safe-area-inset-left) + 16px))",
      }}
    >
      <div
        className="relative w-full max-w-[420px] overflow-hidden rounded-[30px] border shadow-[0_28px_90px_rgba(0,0,0,0.55)]"
        style={{
          borderColor: "rgba(250,204,21,0.24)",
          background: "linear-gradient(180deg, #050505 0%, #111111 54%, #050505 100%)",
          maxHeight: "min(820px, calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 40px))",
        }}
      >
        <div className="pointer-events-none absolute -top-16 right-[-10px] h-44 w-44 rounded-full bg-amber-400/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-[-20px] h-44 w-44 rounded-full bg-amber-200/8 blur-3xl" />

        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/70"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          className="overflow-y-auto px-5 pb-5 pt-5"
          style={{
            maxHeight: "min(820px, calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 40px))",
            paddingBottom: "max(20px, calc(env(safe-area-inset-bottom) + 20px))",
          }}
        >
          <div className="flex flex-col items-center text-center">
            <img
              src="/assets/store/ad_free.png"
              alt="Ad Free"
              className="h-40 w-40 object-contain drop-shadow-[0_16px_30px_rgba(251,191,36,0.3)]"
            />
            <div className="mt-2 text-[11px] font-black uppercase tracking-[0.24em] text-amber-300">
              {t("ui.premium_store.ad_free_badge", "PREMIUM BENEFIT")}
            </div>
            <h3 className="mt-2 text-2xl font-black text-amber-50">
              <AutoShrinkText maxFontSize={28}>
                {t("ui.premium_store.ad_free_info_title", "Ad-Free Harbor Pass")}
              </AutoShrinkText>
            </h3>
            <p className="mt-2 text-sm font-semibold leading-5 text-amber-100/80">
              {t(
                "ui.premium_store.ad_free_info_subtitle",
                "Premium rescue rights refresh at the start of each new run."
              )}
            </p>
            <div className="mt-3 rounded-full border border-amber-300/25 bg-amber-400/10 px-4 py-2 text-base font-black text-amber-200">
              {monthlyPriceLabel ?? "$4.99 / mo"}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <FeatureRow
              title={t("ui.premium_store.ad_free_feature_no_ads_title", "Ad-Free Gameplay")}
              description={t(
                "ui.premium_store.ad_free_feature_no_ads_desc",
                "Enjoy the game without interstitial ads interrupting your journey."
              )}
            />
            <FeatureRow
              title={t("ui.premium_store.ad_free_feature_global_title", "1 Full Run Refresh")}
              description={t(
                "ui.premium_store.ad_free_feature_global_desc",
                "Once per run, fully restore all storage space and all hook capacity."
              )}
            />
            <FeatureRow
              title={t("ui.premium_store.ad_free_feature_scenario_title", "1 Scenario Refresh")}
              description={t(
                "ui.premium_store.ad_free_feature_scenario_desc",
                "Once per run, fully restore whichever condition caused the game over."
              )}
            />
            <FeatureRow
              title={t("ui.premium_store.ad_free_feature_quick_title", "3 Instant Saves Per Type")}
              description={t(
                "ui.premium_store.ad_free_feature_quick_desc",
                "Each run includes 3 rod saves and 3 storage saves with no ad watch required."
              )}
            />
          </div>

          <div className="mt-5 flex flex-col gap-3">
            <div
              className="rounded-[18px] border px-4 py-3 text-left"
              style={{
                borderColor: "rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.04)",
              }}
            >
              <div className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-300">
                {t("ui.premium_store.subscription_compliance_badge", "AUTO-RENEWABLE SUBSCRIPTION")}
              </div>
              <div className="mt-2 text-sm font-bold leading-5 text-white">
                {t("ui.premium_store.ad_free_info_title", "Ad-Free Harbor Pass")}
              </div>
              <div className="mt-2 flex flex-col gap-1 text-xs font-semibold text-slate-300">
                <span>{monthlyPlanLabel ?? t("ui.premium_store.ad_free_unlock_monthly", "Monthly for {price}", { price: "$4.99" })}</span>
                <span>{yearlyPlanLabel ?? t("ui.premium_store.ad_free_unlock_yearly", "Yearly for {price}", { price: "$34.99" })}</span>
              </div>
              <p className="mt-3 text-xs font-medium leading-5 text-slate-300">
                {t(
                  "ui.premium_store.subscription_compliance_note",
                  "Monthly and yearly plans renew automatically until canceled in your App Store account settings.",
                )}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => openExternalDocument("https://nbgapp.me/boatman-privacy.html")}
                  className="text-amber-300 underline underline-offset-2 hover:text-amber-200"
                >
                  {t("ui.onboarding_legal_privacy_link", "KVKK Privacy Notice")}
                </button>
                <span className="text-slate-500">•</span>
                <button
                  type="button"
                  onClick={() => openExternalDocument("https://nbgapp.me/boatman-terms.html")}
                  className="text-amber-300 underline underline-offset-2 hover:text-amber-200"
                >
                  {t("ui.onboarding_legal_terms_link", "Terms of Use (EULA)")}
                </button>
              </div>
            </div>

            {isOwned ? (
              <div className="flex items-center justify-center gap-2 rounded-[20px] border border-emerald-400/25 bg-emerald-400/10 px-4 py-4 text-center text-emerald-100">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                <span className="text-sm font-bold">
                  {t("ui.premium_store.ad_free_owned", "Premium is already active on this profile.")}
                </span>
              </div>
            ) : (
              <>
                <Button
                  onClick={async () => {
                    if (isProcessing) return;
                    setIsProcessing(true);
                    try {
                      await onPurchaseMonthly();
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  disabled={isProcessing}
                  className="h-14 rounded-[20px] bg-[linear-gradient(135deg,#facc15,#f59e0b)] text-base font-black text-slate-950 shadow-[0_16px_28px_rgba(245,158,11,0.35)] hover:brightness-105"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  <AutoShrinkText maxFontSize={18}>
                    {monthlyPlanLabel ?? t("ui.premium_store.ad_free_unlock_monthly", "Monthly for {price}", { price: "$4.99" })}
                  </AutoShrinkText>
                </Button>
                <Button
                  onClick={async () => {
                    if (isProcessing) return;
                    setIsProcessing(true);
                    try {
                      await onPurchaseYearly();
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  disabled={isProcessing}
                  className="relative h-14 rounded-[20px] border border-amber-300/30 bg-white/5 text-base font-black text-amber-100 hover:bg-white/10"
                >
                  <span className="absolute -top-2 right-4 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-black">
                    {t("common.best_value", "BEST VALUE")}
                  </span>
                  <AutoShrinkText maxFontSize={18}>
                    {yearlyPlanLabel ?? t("ui.premium_store.ad_free_unlock_yearly", "Yearly for {price}", { price: "$34.99" })}
                  </AutoShrinkText>
                </Button>
              </>
            )}

            <Button
              onClick={onClose}
              variant="ghost"
              className="h-11 rounded-[18px] text-sm font-bold text-slate-300 hover:bg-white/5 hover:text-white"
            >
              {t("ui.close", "Close")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
