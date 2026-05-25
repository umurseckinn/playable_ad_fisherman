const TR_TRANSLATIONS: Record<string, string> = {
  "ui.rod_rescue_pending": "Olta Yardımı Hazırlanıyor",
  "ui.boat_rescue_pending": "Tekne Yardımı Hazırlanıyor",
  "ui.preparing_hook_rescue": "Son şans olta yardımın hazırlanıyor...",
  "ui.preparing_boat_rescue": "Acil deniz yardımın hazırlanıyor...",
  "common.game_over": "Oyun Bitti",
  "common.info": "DETAY",
  "game.feedback.rod_broken": "OLTA KIRILDI!",
  "game.feedback.weight_reduced": "-2 kg",
  "game.over.boat_sank": "Tekne battı! Fazla yük yüzünden ezildi.",
  "game.over.no_hooks": "Olta artık kullanılamaz! Tüm kancalar kırıldı.",
  "entities.bubble.name": "Balon Balığı",
  "entities.sakura.name": "Sakura Balığı",
  "entities.zap.name": "Şimşek Balığı",
  "entities.candy.name": "Şeker Balığı",
  "entities.moon.name": "Ay Balığı",
  "entities.lava.name": "Lav Balığı",
  "entities.crystal.name": "Kristal Balığı",
  "entities.leaf.name": "Yaprak Balığı",
  "entities.tide.name": "Gelgit Balığı",
  "entities.coral.name": "Mercan Resifi",
  "entities.gold_doubloon.name": "Altın Dublon",
  "entities.whirlpool.name": "Girdap",
  "entities.sunken_boat.name": "Batık Tekne",
  "entities.shark_skeleton.name": "Köpekbalığı İskeleti",
  "entities.anchor.name": "Paslı Çapa",
  "entities.shell.name": "Deniz Kabuğu",
  "entities.env_bubbles.name": "Kabarcıklar",
  "entities.king.name": "Kral Balık",
  "entities.galaxy.name": "Galaksi Balığı",
  "entities.mushroom.name": "Mantar Balığı",
};

export function t(
  keyPath: string,
  defaultValue?: string,
  variables?: Record<string, string | number>,
) {
  let result = TR_TRANSLATIONS[keyPath] ?? defaultValue ?? keyPath;

  if (variables) {
    for (const [key, value] of Object.entries(variables)) {
      result = result.replace(`{${key}}`, String(value));
    }
  }

  return result;
}

export function getFontFamily(type: "display" | "body" = "display") {
  return type === "display" ? "'Fredoka', sans-serif" : "'Outfit', sans-serif";
}

export function getCanvasFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  fontSuffix?: string,
) {
  const suffix = fontSuffix || ` ${getFontFamily()}`;
  let size = startSize;
  ctx.font = `bold ${size}px${suffix}`;

  while (ctx.measureText(text).width > maxWidth && size > 6) {
    size -= 0.5;
    ctx.font = `bold ${size}px${suffix}`;
  }

  return ctx.font;
}
