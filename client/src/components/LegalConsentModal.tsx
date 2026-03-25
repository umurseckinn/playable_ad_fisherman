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

  return (
    <div className="fixed inset-0 z-[560] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-[32px] border-4 border-sky-100 bg-white p-7 shadow-2xl">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-sky-100 text-sky-600 shadow-inner">
            <ShieldCheck className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-display font-black text-slate-900">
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

        <div className="mt-6 space-y-4">
          <div className="rounded-3xl border-2 border-slate-100 bg-slate-50/80 p-4">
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

          <div className="rounded-3xl border-2 border-slate-100 bg-slate-50/80 p-4">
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
          className="mt-6 h-14 w-full rounded-2xl bg-sky-600 text-base font-black hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {t("ui.onboarding_legal_continue", "Continue")}
        </Button>
      </div>
    </div>
  );
}
