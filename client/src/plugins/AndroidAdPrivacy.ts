import { registerPlugin } from "@capacitor/core";

export type AndroidAdPrivacyConsentStatus =
  | "NOT_REQUIRED"
  | "OBTAINED"
  | "REQUIRED"
  | "UNKNOWN";

export interface AndroidAdPrivacyInfo {
  status: AndroidAdPrivacyConsentStatus;
  isConsentFormAvailable?: boolean;
  isPrivacyOptionsRequired?: boolean;
  canRequestAds?: boolean;
}

export interface AndroidAdPrivacyRequestOptions {
  debugGeography?: number;
  testDeviceIdentifiers?: string[];
  tagForUnderAgeOfConsent?: boolean;
}

export interface AndroidAdPrivacyPlugin {
  requestConsentInfo(
    options?: AndroidAdPrivacyRequestOptions,
  ): Promise<AndroidAdPrivacyInfo>;
  loadAndShowConsentFormIfRequired(): Promise<AndroidAdPrivacyInfo>;
  showPrivacyOptionsForm(): Promise<AndroidAdPrivacyInfo>;
}

export const androidAdPrivacy = registerPlugin<AndroidAdPrivacyPlugin>(
  "AndroidAdPrivacy",
);
