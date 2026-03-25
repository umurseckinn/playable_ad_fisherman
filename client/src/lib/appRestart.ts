import { Capacitor } from "@capacitor/core";

const FORCE_LAUNCH_SPLASH_KEY = "fj_forceLaunchSplash";
const SESSION_LAUNCH_SPLASH_SEEN_KEY = "fj_launchSplashSeen";

function readAndClearLaunchSplashFlag(): boolean {
  try {
    const shouldShow = sessionStorage.getItem(FORCE_LAUNCH_SPLASH_KEY) === "true";
    if (shouldShow) {
      sessionStorage.removeItem(FORCE_LAUNCH_SPLASH_KEY);
    }
    return shouldShow;
  } catch {
    return false;
  }
}

export function shouldShowLaunchSplash(): boolean {
  const forced = readAndClearLaunchSplashFlag();
  if (forced) {
    return true;
  }

  if (Capacitor.getPlatform() !== "web") {
    return false;
  }

  try {
    const hasSeenSplash = sessionStorage.getItem(SESSION_LAUNCH_SPLASH_SEEN_KEY) === "true";
    if (!hasSeenSplash) {
      sessionStorage.setItem(SESSION_LAUNCH_SPLASH_SEEN_KEY, "true");
    }
    return !hasSeenSplash;
  } catch {
    return true;
  }
}

export function restartAppToFirstLaunch(path = "/") {
  try {
    sessionStorage.setItem(FORCE_LAUNCH_SPLASH_KEY, "true");
  } catch {
    // Best effort only. Reload should still happen even if sessionStorage is unavailable.
  }

  window.location.replace(path);
}
