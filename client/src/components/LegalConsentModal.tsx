import { ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/lib/i18n";

interface LegalConsentModalProps {
  isOpen: boolean;
  privacyAccepted: boolean;
  termsAccepted: boolean;
  onPrivacyAcceptedChange: (checked: boolean) => void;
  onTermsAcceptedChange: (checked: boolean) => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onContinue: () => void;
}

export function LegalConsentModal({
  isOpen,
  privacyAccepted,
  termsAccepted,
  onPrivacyAcceptedChange,
  onTermsAcceptedChange,
  onOpenPrivacy,
  onOpenTerms,
  onContinue,
}: LegalConsentModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  const canContinue = privacyAccepted && termsAccepted;
  const safeTop = "env(safe-area-inset-top, 0px)";
  const safeRight = "env(safe-area-inset-right, 0px)";
  const safeBottom = "env(safe-area-inset-bottom, 0px)";
  const safeLeft = "env(safe-area-inset-left, 0px)";
  const modalMaxHeight = "min(760px, calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 32px))";

  return (
    <div
      className="fixed inset-0 z-[560] flex items-center justify-center bg-slate-950/85 backdrop-blur-md"
      style={{
        paddingTop: `max(16px, calc(${safeTop} + 16px))`,
        paddingRight: `max(12px, calc(${safeRight} + 12px))`,
        paddingBottom: `max(16px, calc(${safeBottom} + 16px))`,
        paddingLeft: `max(12px, calc(${safeLeft} + 12px))`,
      }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[28px] border-4 border-sky-100 bg-white shadow-2xl"
        style={{ maxHeight: modalMaxHeight }}
      >
        <div
          className="overflow-y-auto px-4 pb-4 pt-5 sm:px-6 sm:pb-6 sm:pt-6"
          style={{
            maxHeight: modalMaxHeight,
            paddingBottom: `max(16px, calc(${safeBottom} + 16px))`,
          }}
        >
          <div className="flex flex-col items-center text-center gap-3 sm:gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-sky-100 text-sky-600 shadow-inner sm:h-20 sm:w-20 sm:rounded-[28px]">
              <ShieldCheck className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-display font-black text-slate-900 sm:text-3xl">
                {t("ui.onboarding_legal_title", "Before You Set Sail")}
              </h2>
              <p className="text-sm font-medium leading-6 text-slate-500">
                {t(
                  "ui.onboarding_legal_desc",
                  "Please review and accept both documents to continue into the harbor.",
                )}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3 sm:mt-6 sm:space-y-4">
            <div className="rounded-[24px] border-2 border-slate-100 bg-slate-50/80 p-3.5 sm:rounded-3xl sm:p-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={privacyAccepted}
                  onCheckedChange={(checked) => onPrivacyAcceptedChange(Boolean(checked))}
                  aria-label={t("ui.onboarding_legal_privacy_link", "KVKK Privacy Notice")}
                  className="mt-1 h-5 w-5 rounded-md"
                />
                <div className="min-w-0 flex-1">
                  <p className="block text-sm font-semibold leading-6 text-slate-700">
                    {t("ui.onboarding_legal_privacy_prefix", "I have read and accept the")}{" "}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="inline-flex items-center gap-1 font-black text-sky-700 underline underline-offset-4"
                    >
                      {t("ui.onboarding_legal_privacy_link", "KVKK Privacy Notice")}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[24px] border-2 border-slate-100 bg-slate-50/80 p-3.5 sm:rounded-3xl sm:p-4">
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={termsAccepted}
                  onCheckedChange={(checked) => onTermsAcceptedChange(Boolean(checked))}
                  aria-label={t("ui.onboarding_legal_terms_link", "Terms of Use (EULA)")}
                  className="mt-1 h-5 w-5 rounded-md"
                />
                <div className="min-w-0 flex-1">
                  <p className="block text-sm font-semibold leading-6 text-slate-700">
                    {t("ui.onboarding_legal_terms_prefix", "I have read and accept the")}{" "}
                    <button
                      type="button"
                      onClick={onOpenTerms}
                      className="inline-flex items-center gap-1 font-black text-sky-700 underline underline-offset-4"
                    >
                      {t("ui.onboarding_legal_terms_link", "Terms of Use (EULA)")}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Button
            onClick={onContinue}
            disabled={!canContinue}
            className="mt-5 h-13 w-full rounded-2xl bg-sky-600 text-base font-black hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 sm:mt-6 sm:h-14"
          >
            {t("ui.onboarding_legal_continue", "Continue")}
          </Button>
        </div>
      </div>
    </div>
  );
}
