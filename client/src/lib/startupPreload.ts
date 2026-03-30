import { getActiveVehicleId } from "../game/storage";
import { preloadStageBackgrounds } from "../game/levelNames";
import { ASSETS } from "../game/SpriteManager";
import { VEHICLES } from "../game/vehicles";

const HOME_ASSET_URLS = [
  "/assets/home-logo-emblem.webp",
  "/assets/fish/bubble_fish.png",
  "/assets/fish/sakura_fish.png",
  "/assets/fish/zap_fish.png",
  "/assets/fish/candy_fish.png",
  "/assets/fish/moon_fish.png",
  "/assets/fish/lava_fish.png",
  "/assets/fish/crystal_fish.png",
  "/assets/fish/leaf_fish.png",
  "/assets/fish/tide_fish.png",
  "/assets/fish/galaxy_fish.png",
  "/assets/fish/mushroom_fish.png",
  "/assets/fish/king_fish.png",
  "/assets/environment/coral.png",
  "/assets/environment/sea_kelp.png",
  "/assets/environment/sea_rock.png",
  "/assets/environment/gold_doubloon.png",
  "/assets/environment/whirlpool.png",
  "/assets/environment/sunken_boat.png",
  "/assets/environment/shark_skeleton.png",
  "/assets/environment/anchor.png",
  "/assets/environment/shell.png",
  "/assets/environment/bubbles.png",
  "/assets/boosters/harpoon.png",
  "/assets/boosters/net.png",
  "/assets/boosters/tnt.png",
  "/assets/boosters/the_anchor.png",
];

const GARAGE_BOAT_URLS = VEHICLES.map((vehicle) => `/assets/fisherman_and_boat/${vehicle.file}`);
const GAMEPLAY_ASSET_URLS = [
  ASSETS.boat_t1,
  ASSETS.boat_t2,
  ASSETS.boat_t3,
  ASSETS.boat_t4,
  ASSETS.boat_t5,
  ASSETS.boat_t6,
  ASSETS.boat_t7,
  ASSETS.boat_t8,
  ASSETS.boat_t9,
  ASSETS.boat_t10,
  ASSETS.rod_l1,
  ASSETS.rod_l2,
  ASSETS.rod_l3,
  ASSETS.rod_l4,
  ASSETS.rod_l5,
  ASSETS.magical_hook,
];
let launchPreloadStarted = false;

type Priority = "high" | "auto";

function preloadImage(url: string, priority: Priority = "auto"): Promise<void> {
  return new Promise((resolve) => {
    const image = new Image();
    image.decoding = "async";

    if ("fetchPriority" in image) {
      (image as HTMLImageElement & { fetchPriority?: Priority }).fetchPriority = priority;
    }

    const finish = () => resolve();
    image.onload = finish;
    image.onerror = finish;
    image.src = url;

    if (image.complete) {
      resolve();
    }
  });
}

function getActiveGarageBoatUrl(): string {
  const activeVehicleId = getActiveVehicleId();
  const activeVehicle = VEHICLES.find((vehicle) => vehicle.id === activeVehicleId) ?? VEHICLES[0];
  return `/assets/fisherman_and_boat/${activeVehicle.file}`;
}

export function startLaunchPreload() {
  if (launchPreloadStarted || typeof window === "undefined") {
    return;
  }

  launchPreloadStarted = true;

  const activeBoatUrl = getActiveGarageBoatUrl();
  const criticalUrls = ["/assets/home-logo-emblem.webp", activeBoatUrl];
  const backgroundUrls = [
    ...HOME_ASSET_URLS,
    ...GARAGE_BOAT_URLS,
    ...GAMEPLAY_ASSET_URLS,
  ].filter((url, index, urls) => urls.indexOf(url) === index && !criticalUrls.includes(url));

  criticalUrls.forEach((url) => {
    void preloadImage(url, "high");
  });

  backgroundUrls.forEach((url) => {
    void preloadImage(url, "auto");
  });

  preloadStageBackgrounds({ eager: true });
}
