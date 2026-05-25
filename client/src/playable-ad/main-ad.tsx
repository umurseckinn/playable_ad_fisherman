import { createRoot } from "react-dom/client";
import { PlayableAdApp } from "./PlayableAdApp";

function mountPlayableAd() {
  const container = document.getElementById("root");

  if (!container) {
    return false;
  }

  createRoot(container).render(<PlayableAdApp />);
  return true;
}

if (!mountPlayableAd()) {
  window.addEventListener(
    "DOMContentLoaded",
    () => {
      mountPlayableAd();
    },
    { once: true },
  );
}
