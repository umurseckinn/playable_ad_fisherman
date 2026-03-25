import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

const launchSplash = document.getElementById("launch-splash");

if (launchSplash) {
  window.setTimeout(() => {
    launchSplash.classList.add("is-hiding");

    window.setTimeout(() => {
      launchSplash.remove();
    }, 320);
  }, 3500);
}
