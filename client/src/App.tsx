import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Game from "@/pages/Game";
import Garage from "@/pages/Garage";
import LevelSelect from "@/pages/LevelSelect";
import Leaderboard from "@/pages/Leaderboard";
import Achievements from "@/pages/Achievements";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { AchievementManager } from "@/managers/AchievementManager";
import { AudioManager } from "@/managers/AudioManager";
import { adMobService } from "@/services/AdMobService";
import { t } from "@/lib/i18n";

import { getAdminMode } from "./game/storage";

function GarageWrapper() {
  const [, setLocation] = useLocation();
  const isAdminMode = getAdminMode();

  return (
    <Garage
      onStartFishing={(vehicleId) => {
        if (isAdminMode) {
          setLocation(`/game?vehicle=${vehicleId}`);
        } else {
          setLocation(`/levels?vehicle=${vehicleId}`);
        }
      }}
    />
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/garage" component={GarageWrapper} />
      <Route path="/levels" component={LevelSelect} />
      <Route path="/game" component={Game} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/achievements" component={Achievements} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [achievementToast, setAchievementToast] = useState<{ icon: string; title: string } | null>(null);

  useEffect(() => {
    let toastTimeout: number | null = null;
    AchievementManager.getInstance().setOnUnlock((def) => {
      setAchievementToast({
        icon: def.icon,
        title: t(`achievements.items.${def.id}.title`, def.title),
      });
      if (toastTimeout !== null) {
        window.clearTimeout(toastTimeout);
      }
      toastTimeout = window.setTimeout(() => setAchievementToast(null), 3000);
    });

    return () => {
      if (toastTimeout !== null) {
        window.clearTimeout(toastTimeout);
      }
      AchievementManager.getInstance().setOnUnlock(null);
    };
  }, []);

  useEffect(() => {
    const audioManager = AudioManager.getInstance();
    const startMusic = () => {
      audioManager.playMusic();
    };
    const handleVisibilityChange = () => {
      const isVisible = document.visibilityState === "visible";
      audioManager.handleVisibilityChange(isVisible);
      if (isVisible) {
        audioManager.playMusic();
      }
    };
    const handleForeground = () => {
      audioManager.handleVisibilityChange(true);
      audioManager.playMusic();
    };
    const handleResume = () => {
      handleForeground();
    };

    document.addEventListener("touchstart", startMusic, { once: true, passive: true });
    document.addEventListener("click", startMusic, { once: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleForeground);
    window.addEventListener("pageshow", handleForeground);
    document.addEventListener("resume", handleResume as EventListener);

    return () => {
      document.removeEventListener("touchstart", startMusic);
      document.removeEventListener("click", startMusic);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleForeground);
      window.removeEventListener("pageshow", handleForeground);
      document.removeEventListener("resume", handleResume as EventListener);
    };
  }, []);

  useEffect(() => {
    void adMobService.initialize().catch((error) => {
      console.error("AdMob initialization failed.", error);
    });
  }, []);

  useEffect(() => {
    let disposed = false;
    let timerId: number | null = null;

    const requestTrackingPermission = () => {
      if (disposed) {
        return;
      }

      void adMobService.requestTrackingPermissionIfNeeded().catch((error) => {
        console.error("AdMob tracking permission prompt failed.", error);
      });
    };

    const scheduleTrackingPermissionRequest = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }

      timerId = window.setTimeout(() => {
        requestTrackingPermission();
      }, 600);
    };

    const handleInitialInteraction = () => {
      document.removeEventListener("touchstart", handleInitialInteraction);
      document.removeEventListener("click", handleInitialInteraction);
      scheduleTrackingPermissionRequest();
    };

    const handleForeground = () => {
      if (document.visibilityState !== "visible") {
        return;
      }

      scheduleTrackingPermissionRequest();
    };

    document.addEventListener("touchstart", handleInitialInteraction, { once: true, passive: true });
    document.addEventListener("click", handleInitialInteraction, { once: true });
    document.addEventListener("visibilitychange", handleForeground);
    window.addEventListener("focus", handleForeground);
    window.addEventListener("pageshow", handleForeground);
    document.addEventListener("resume", handleForeground as EventListener);

    scheduleTrackingPermissionRequest();

    return () => {
      disposed = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      document.removeEventListener("touchstart", handleInitialInteraction);
      document.removeEventListener("click", handleInitialInteraction);
      document.removeEventListener("visibilitychange", handleForeground);
      window.removeEventListener("focus", handleForeground);
      window.removeEventListener("pageshow", handleForeground);
      document.removeEventListener("resume", handleForeground as EventListener);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      {achievementToast && (
        <div
          className="fixed z-[300] animate-in fade-in slide-in-from-top-2 duration-300"
          style={{
            top: "max(28px, calc(env(safe-area-inset-top, 0px) + 28px))",
            left: "max(16px, calc(env(safe-area-inset-left, 0px) + 16px))",
            right: "max(16px, calc(env(safe-area-inset-right, 0px) + 16px))",
            pointerEvents: "none",
          }}
        >
          <div className="mx-auto flex w-full max-w-[320px] items-center gap-3 rounded-2xl border border-[rgba(245,200,66,0.22)] bg-[rgba(245,200,66,0.12)] px-3 py-2.5 text-white/90 backdrop-blur-md">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[rgba(245,200,66,0.14)]">
              <span className="text-xl">{achievementToast.icon}</span>
              <div className="absolute -bottom-[3px] -right-[3px] flex h-[14px] w-[14px] items-center justify-center rounded-full bg-[#F5C842] text-[8px] font-extrabold text-[#1a1a2e]">
                ✓
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="line-clamp-2 text-sm font-bold leading-tight text-white">
                {achievementToast.title}
              </div>
            </div>
          </div>
        </div>
      )}
      <Router />
    </QueryClientProvider>
  );
}

export default App;
