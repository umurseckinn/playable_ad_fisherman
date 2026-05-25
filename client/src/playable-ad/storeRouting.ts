export type FbPlayableAdLike = {
  onCTAClick: () => void;
};

export type GoogleExitApiLike = {
  exit: () => void;
};

export type GoogleEnablerLike = {
  exit: (exitId?: string) => void;
};

declare const FbPlayableAd: FbPlayableAdLike | undefined;
declare const ExitApi: GoogleExitApiLike | undefined;
declare const Enabler: GoogleEnablerLike | undefined;

export function openStoreFromCta(_event?: Event) {
  if (typeof FbPlayableAd !== "undefined" && typeof FbPlayableAd.onCTAClick === "function") {
    try {
      FbPlayableAd.onCTAClick();
      return "fb-cta";
    } catch {
      return null;
    }
  }

  if (typeof ExitApi !== "undefined" && typeof ExitApi.exit === "function") {
    try {
      ExitApi.exit();
      return "google-exit-api";
    } catch {
      return null;
    }
  }

  if (typeof Enabler !== "undefined" && typeof Enabler.exit === "function") {
    try {
      Enabler.exit("CTA");
      return "google-enabler";
    } catch {
      return null;
    }
  }

  return null;
}
