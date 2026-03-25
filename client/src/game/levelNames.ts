import { t } from '@/lib/i18n';

export const LEVEL_NAMES: Record<number, string> = {
  1: t('levels.1', "Unexpected Current"),
  2: t('levels.2', "Kelp Cradle"),
  3: t('levels.3', "First Harvest Market"),
  4: t('levels.4', "Sugary Discovery"),
  5: t('levels.5', "Wind's Trial"),
  6: t('levels.6', "Golden Chest Thrill"),
  7: t('levels.7', "Moonfall's Descent"),
  8: t('levels.8', "Pressure of the Deep"),
  9: t('levels.9', "Golden Legend of the Dawn"),
  10: t('levels.10', "Rusted Shackle"),
  11: t('levels.11', "Lure of the Lava"),
  12: t('levels.12', "A Deep Breath"),
  13: t('levels.13', "Tide Storm"),
  14: t('levels.14', "Coral Dungeon"),
  15: t('levels.15', "Whisper of the Leaves"),
  16: t('levels.16', "Night of Bones"),
  17: t('levels.17', "Awakening Whirlpool"),
  18: t('levels.18', "Ocean's Last Breath"),
  19: t('levels.19', "BOSS: Cruel Queen of the Cove"),
  20: t('levels.20', "Coral Shock"),
  21: t('levels.21', "Twin Reef Trap"),
  22: t('levels.22', "Current Inferno"),
  23: t('levels.23', "Sunny Haven"),
  24: t('levels.24', "Cosmic Gate"),
  25: t('levels.25', "Corridor of Skeletons"),
  26: t('levels.26', "Dance of the Twin Whirlpools"),
  27: t('levels.27', "Trial of the Angler"),
  28: t('levels.28', "Respite in Calm Waters"),
  29: t('levels.29', "BOSS: Awakening of the Golden Coral"),
  30: t('levels.30', "First Glimpse into the Abyss"),
  31: t('levels.31', "Collapse of the Hold"),
  32: t('levels.32', "Rain Trap"),
  33: t('levels.33', "A Brief Silence"),
  34: t('levels.34', "The King's Call"),
  35: t('levels.35', "Pitch-Black Depths"),
  36: t('levels.36', "Night Dance of the Mushrooms"),
  37: t('levels.37', "Night of the Star Hunter"),
  38: t('levels.38', "Inevitable Final Move"),
  39: t('levels.39', "BOSS: Beast of the Blue Abyss"),
  40: t('levels.40', "Gates of the Storm"),
  41: t('levels.41', "Torment of the Twin Skeletons"),
  42: t('levels.42', "Breaking Point of the Cargo"),
  43: t('levels.43', "Refuge in the Strait"),
  44: t('levels.44', "Season of the Rising Kings"),
  45: t('levels.45', "Passage Through Dark Waters"),
  46: t('levels.46', "Toxic Mushroom Forest"),
  47: t('levels.47', "Cosmic Deluge"),
  48: t('levels.48', "Trial of the Tempest"),
  49: t('levels.49', "BOSS: Lord of the Storms"),
  50: t('levels.50', "Tears of the Aurora"),
  51: t('levels.51', "Hunt in the Dark"),
  52: t('levels.52', "Magical Respite"),
  53: t('levels.53', "Royal Incursion"),
  54: t('levels.54', "Labyrinth of Corals"),
  55: t('levels.55', "War of Dimensions"),
  56: t('levels.56', "Silent Menace"),
  57: t('levels.57', "Storm of Light"),
  58: t('levels.58', "Night of Reigning Chaos"),
  59: t('levels.59', "BOSS: Wrath of the Aurora Dragon"),
  60: t('levels.60', "Towards the Bloody Phosphorescence"),
  61: t('levels.61', "Curse of Heavy Waters"),
  62: t('levels.62', "Curse of the Tearing Current"),
  63: t('levels.63', "Crimson Sanctuary"),
  64: t('levels.64', "Curse of the Blind Spot"),
  65: t('levels.65', "Vengeance of the Reverse Current"),
  66: t('levels.66', "Curse of Double Agony"),
  67: t('levels.67', "Bloody Silence"),
  68: t('levels.68', "Trial of Deprivation"),
  69: t('levels.69', "BOSS: Nightmare of the Crimson Moon"),
  70: t('levels.70', "Dimensional Gate"),
  71: t('levels.71', "Curse of the Chain Disaster"),
  72: t('levels.72', "Curse of the Invisible Threat"),
  73: t('levels.73', "Island Amidst the Chaos"),
  74: t('levels.74', "Curse of the Sands of Time"),
  75: t('levels.75', "Curse of the Collapsing Market"),
  76: t('levels.76', "Curse of the Skeletal Armada"),
  77: t('levels.77', "Last Refuge in the Maelstrom"),
  78: t('levels.78', "Total Rebellion"),
  79: t('levels.79', "BOSS: Dark Lord of Chaos"),
  80: t('levels.80', "Golden Darkness"),
  81: t('levels.81', "Twin Scourge: The First Seal"),
  82: t('levels.82', "Twin Scourge: The Second Awakening"),
  83: t('levels.83', "Breath of the Champion"),
  84: t('levels.84', "Relentless Grip of Time"),
  85: t('levels.85', "Curse of the Reversed Burden"),
  86: t('levels.86', "Vengeance of the Fugitives"),
  87: t('levels.87', "Calm Before the Dragon's Lair"),
  88: t('levels.88', "Doomsday"),
  89: t('levels.89', "BOSS: Reign of the Golden Dragon"),
  90: t('levels.90', "Dawn of the Final Voyage"),
  91: t('levels.91', "Curse of the Ticking Bomb"),
  92: t('levels.92', "Weight of Dark Matter"),
  93: t('levels.93', "Last Breath of the Legend"),
  94: t('levels.94', "First Herald of the Apocalypse"),
  95: t('levels.95', "Descent into the Abyss"),
  96: t('levels.96', "The Point of No Return"),
  97: t('levels.97', "Screaming Silence"),
  98: t('levels.98', "One Bullet Left"),
  99: t('levels.99', "BOSS: Heart of the Ocean"),
  100: t('levels.100', "FINAL BOSS: Legend Lord")
};

export const STAGE_BACKGROUNDS = [
  "Dawnbreak Cove.png",
  "Twilight_Reef.png",
  "The Whispering Atolls.png",
  "The Abyssal Blue.png",
  "Tempest Strait.png",
  "Aurora_Depths.png",
  "Crimson_Moon.png",
  "Chaos_Vortex.png",
  "The Paragon's Run.png",
  "Legend's End.png"
];

const stageBackgroundUrls = STAGE_BACKGROUNDS.map((name) => `/assets/episodes/${name}`);
let stageBackgroundPreloadStarted = false;

export const preloadStageBackgrounds = (options?: { eager?: boolean }) => {
  if (stageBackgroundPreloadStarted) return;
  if (typeof window === 'undefined') return;
  stageBackgroundPreloadStarted = true;
  const run = () => {
    stageBackgroundUrls.forEach((url) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    });
  };
  if (options?.eager) {
    run();
    return;
  }
  const idle = (window as any).requestIdleCallback as undefined | ((cb: () => void, opts?: { timeout: number }) => void);
  if (idle) {
    idle(run, { timeout: 1500 });
  } else {
    setTimeout(run, 0);
  }
};
