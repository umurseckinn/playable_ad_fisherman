import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { shouldShowLaunchSplash } from "./lib/appRestart";
import { startLaunchPreload } from "./lib/startupPreload";

const launchSplash = document.getElementById("launch-splash");
const shouldShowSplash = shouldShowLaunchSplash();

startLaunchPreload();

if (launchSplash && shouldShowSplash) {
  requestAnimationFrame(() => {
    launchSplash.classList.add("is-visible");
  });

  window.setTimeout(() => {
    launchSplash.classList.add("is-hiding");

    window.setTimeout(() => {
      launchSplash.remove();
    }, 350);
  }, 3400);
} else {
  launchSplash?.remove();
}

createRoot(document.getElementById("root")!).render(<App />);
