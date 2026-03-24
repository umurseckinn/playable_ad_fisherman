# BALIK KEŞFETME & ITEM KAZANMA ANİMASYONLARI — TAM UYGULAMA TALİMATLARI

## ÖNEMLİ KURAL

- Balık animasyonu: sadece level 2+, sadece ilk yakalanmada tetiklenir
- Item animasyonu: her kazanımda tetiklenir, "ilk kez" koşulu yok
- Aynı balık ikinci kez yakalanırsa animasyon çalışmaz

---

## ADIM 1 — DOSYA YAPISI

```
components/
  FishDiscoveryOverlay.tsx
  FishDiscoveryParticles.tsx
  FishNameReveal.tsx
  ItemRewardOverlay.tsx        ← YENİ
  ItemRewardParticles.tsx      ← YENİ
hooks/
  useFishDiscoveryAnimation.ts
  useItemRewardAnimation.ts    ← YENİ
constants/
  fishThemes.ts
  itemThemes.ts                ← YENİ
  zIndexLevels.ts
```

### zIndexLevels.ts

```typescript
export const zIndexLevels = {
  fishInfoPopup: 100,
  fishDiscoveryOverlay: 200,
  fishDiscoveryParticles: 210,
  fishDiscoveryFish: 220,
  fishDiscoveryText: 230,
  itemRewardOverlay: 240,      // ← YENİ
  itemRewardParticles: 250,    // ← YENİ
  itemRewardAsset: 260,        // ← YENİ
  itemRewardText: 270,         // ← YENİ
} as const;
```

---

## ADIM 2 — BALIK TEMATİK YAPILANDIRMA

### constants/fishThemes.ts

```typescript
export type FishRarity = 'common' | 'rare' | 'legendary';
export type ParticleShape = 'circle' | 'star' | 'diamond' | 'bubble' | 'sparkle';

export interface FishTheme {
  rarity: FishRarity;
  glowColor: string;
  glowColorAlt: string;
  particleColors: string[];
  particleShapes: ParticleShape[];
  overlayTint: string;
  subTitle: string;
  idleAnimation: 'float' | 'drift' | 'pulse';
}

export const fishThemes: Record<string, FishTheme> = {
  bubble_fish: {
    rarity: 'common',
    glowColor: 'rgba(147, 210, 255, 0.90)',
    glowColorAlt: 'rgba(200, 235, 255, 0.60)',
    particleColors: ['#b3e5fc', '#81d4fa', '#e1f5fe', '#ffffff', '#c8eeff'],
    particleShapes: ['bubble', 'circle', 'sparkle'],
    overlayTint: 'rgba(8, 18, 35, 0.76)',
    subTitle: 'Baloncukların sesi duyuldu! 🫧',
    idleAnimation: 'float',
    // idle: yavaş yukarı-aşağı, bubble parçacıklar sürekli küçük opacity döngüsü
  },

  candy_fish: {
    rarity: 'common',
    glowColor: 'rgba(255, 150, 170, 0.88)',
    glowColorAlt: 'rgba(255, 200, 210, 0.55)',
    particleColors: ['#f48fb1', '#fce4ec', '#ff80ab', '#ffe0e6', '#ffffff'],
    particleShapes: ['circle', 'star', 'sparkle'],
    overlayTint: 'rgba(20, 8, 12, 0.76)',
    subTitle: 'Tatlı bir sürpriz! 🍬',
    idleAnimation: 'drift',
  },

  crystal_fish: {
    rarity: 'rare',
    glowColor: 'rgba(180, 130, 255, 0.92)',
    glowColorAlt: 'rgba(130, 220, 255, 0.60)',
    particleColors: ['#ce93d8', '#b39ddb', '#80deea', '#e1bee7', '#ffffff', '#f3e5f5'],
    particleShapes: ['diamond', 'sparkle', 'star'],
    overlayTint: 'rgba(10, 5, 25, 0.80)',
    subTitle: 'Kristal berraklığında bir keşif! 💎',
    idleAnimation: 'pulse',
  },

  galaxy_fish: {
    rarity: 'rare',
    glowColor: 'rgba(130, 80, 255, 0.90)',
    glowColorAlt: 'rgba(255, 80, 180, 0.50)',
    particleColors: ['#7c4dff', '#e040fb', '#00e5ff', '#ffffff', '#b388ff', '#ff80ab'],
    particleShapes: ['star', 'sparkle', 'circle'],
    overlayTint: 'rgba(4, 2, 18, 0.82)',
    subTitle: 'Galaksiden bir ziyaretçi! 🌌',
    idleAnimation: 'drift',
  },

  lava_fish: {
    rarity: 'rare',
    glowColor: 'rgba(255, 100, 20, 0.95)',
    glowColorAlt: 'rgba(255, 60, 0, 0.55)',
    particleColors: ['#ff6d00', '#ff3d00', '#ffab40', '#bf360c', '#ffccbc'],
    particleShapes: ['circle', 'sparkle', 'diamond'],
    overlayTint: 'rgba(18, 4, 0, 0.84)',
    subTitle: 'Volkanın derinliklerinden çıktı! 🌋',
    idleAnimation: 'pulse',
    // idle: glow boxShadow intensity 0.70→1.0→0.70, duration: 1.8s
    // parçacık angle bias: 0–180deg (üst yarım küre), bazıları scale-up+fade (kor patlaması)
  },

  leaf_fish: {
    rarity: 'common',
    glowColor: 'rgba(255, 160, 30, 0.88)',
    glowColorAlt: 'rgba(200, 80, 10, 0.50)',
    particleColors: ['#ff8f00', '#e65100', '#ffca28', '#ff6d00', '#ffe082'],
    particleShapes: ['sparkle', 'star', 'circle'],
    overlayTint: 'rgba(15, 5, 0, 0.78)',
    subTitle: 'Sonbahar sularından bir selam! 🍂',
    idleAnimation: 'drift',
    // idle ek: rotate [-3deg, 0, 3deg, 0] döngüsü, duration: 3.4s (drift ile paralel)
    // parçacık: gravity arc (aşağı ağırlıklı), her parçacık rotate[-180→180] ile döner
  },

  moon_fish: {
    rarity: 'rare',
    glowColor: 'rgba(200, 210, 255, 0.88)',
    glowColorAlt: 'rgba(255, 230, 150, 0.50)',
    particleColors: ['#e8eaf6', '#c5cae9', '#fff9c4', '#ffffff', '#b0bec5', '#fffde7'],
    particleShapes: ['star', 'sparkle', 'bubble'],
    overlayTint: 'rgba(5, 5, 18, 0.82)',
    subTitle: 'Ayın yansımasından doğdu! 🌙',
    idleAnimation: 'float',
    // parçacık: fırlamaz, yerinde belirir ve solar (opacity 0→1→0), duration max 1300ms
  },

  mushroom_fish: {
    rarity: 'rare',
    glowColor: 'rgba(220, 50, 50, 0.90)',
    glowColorAlt: 'rgba(180, 60, 180, 0.45)',
    particleColors: ['#e53935', '#ff8a65', '#ffd54f', '#ce93d8', '#ffffff', '#ffccbc'],
    particleShapes: ['circle', 'sparkle', 'star'],
    overlayTint: 'rgba(15, 2, 2, 0.82)',
    subTitle: 'Büyülü ormanın sırrı! 🍄',
    idleAnimation: 'pulse',
    // idle: 3-4 sparkle parçacık sahne üzerinde opacity 0.3→0.8→0.3 döngüsü
    // parçacık patlaması: 2 aşamalı — önce yukarı grup (spor efekti, 0–90deg), sonra yanlara yayılma
  },

  sakura_fish: {
    rarity: 'common',
    glowColor: 'rgba(255, 180, 200, 0.88)',
    glowColorAlt: 'rgba(255, 210, 225, 0.55)',
    particleColors: ['#f8bbd0', '#f48fb1', '#fce4ec', '#ffffff', '#ff80ab', '#ffd6e0'],
    particleShapes: ['circle', 'sparkle', 'bubble'],
    overlayTint: 'rgba(18, 5, 10, 0.76)',
    subTitle: 'Kiraz çiçeklerinin dansı! 🌸',
    idleAnimation: 'drift',
    // idle ek: rotate [-2deg, 0, 2deg, 0] döngüsü, duration: 4.0s (drift ile paralel)
    // parçacık: sağdan sola+aşağı arc (petal düşme), her parçacık rotate döner, angle: 180–360deg
  },

  tide_fish: {
    rarity: 'rare',
    glowColor: 'rgba(0, 210, 230, 0.92)',
    glowColorAlt: 'rgba(100, 240, 255, 0.55)',
    particleColors: ['#00e5ff', '#80deea', '#b2ebf2', '#ffffff', '#0097a7', '#e0f7fa'],
    particleShapes: ['bubble', 'circle', 'sparkle'],
    overlayTint: 'rgba(0, 10, 20, 0.82)',
    subTitle: 'Gelgitin sesi duyuldu! 🌊',
    idleAnimation: 'drift',
    // idle ek: scale [1, 1.02, 0.98, 1] dalga nefesi, duration: 2.2s (drift ile paralel)
    // giriş animasyonu FARKLI: sağdan değil, aşağıdan yukarıya süzülerek gelir
    //   y: viewportHeight+200 → 0, duration: 950ms, easing: cubic-bezier(0.34, 1.56, 0.64, 1)
    //   hafif rotate: 8deg → 0deg
    // parçacık: bubble ağırlıklı, yukarı doğru yükselir (dalga köpüğü), 270–360+0–90deg arc
  },

  zap_fish: {
    rarity: 'rare',
    glowColor: 'rgba(255, 230, 50, 0.95)',
    glowColorAlt: 'rgba(100, 230, 255, 0.60)',
    particleColors: ['#fff176', '#ffe57f', '#00e5ff', '#ffffff', '#ffeb3b', '#b2ebf2'],
    particleShapes: ['star', 'sparkle', 'diamond'],
    overlayTint: 'rgba(12, 12, 5, 0.82)',
    subTitle: 'Elektrik çarptı! ⚡',
    idleAnimation: 'pulse',
    // giriş animasyonu FARKLI: ekrana dikey yukarıdan düşer, tam ortaya gelince elektrik şok bounce
    //   y: -(viewportHeight/2 + 200) → 0, duration: 600ms, easing: cubic-bezier(0.36, 0.07, 0.19, 0.97)
    //   bounce: scale [1, 1.15, 0.92, 1.06, 1.0], duration: 400ms, delay: 600ms
    //   giriş sırasında ekran kısa flash: overlayTint'e beyaz/sarı anlık parlaması (opacity 0→0.3→0, 80ms)
    // idle: scale pulse hızlı — duration: 1.6s (diğerlerinden daha enerjik)
    // parçacık: çift renk (sarı + cyan), hızlı fırlama (duration: 400–700ms), bolt şekli için diamond kullan
    //           angle: tam 360deg eşit dağılım, mesafe geniş: 120–240px
  },

  king_fish: {
    rarity: 'legendary',
    glowColor: 'rgba(255, 200, 50, 0.95)',
    glowColorAlt: 'rgba(255, 140, 30, 0.65)',
    particleColors: ['#ffd700', '#ffb300', '#ffe57f', '#ffffff', '#ff6f00', '#fff9c4'],
    particleShapes: ['star', 'diamond', 'sparkle'],
    overlayTint: 'rgba(15, 8, 0, 0.82)',
    subTitle: 'Denizlerin efsanevi kralı! 👑',
    idleAnimation: 'float',
  },
};

export const defaultFishTheme: FishTheme = {
  rarity: 'common',
  glowColor: 'rgba(255, 220, 80, 0.75)',
  glowColorAlt: 'rgba(255, 240, 150, 0.45)',
  particleColors: ['#ffd700', '#ffe566', '#fff4b8', '#ffffff'],
  particleShapes: ['star', 'sparkle', 'circle'],
  overlayTint: 'rgba(8, 8, 15, 0.78)',
  subTitle: 'Yeni bir balık keşfedildi! ✨',
  idleAnimation: 'float',
};
```

---

## ADIM 3 — ITEM TEMATİK YAPILANDIRMA

### constants/itemThemes.ts

```typescript
export type ItemAnimationStyle =
  | 'spin_land'      // dönerek düşer, yere çarpar, sıçrar
  | 'float_up'       // aşağıdan yukarı yükselir, ortada asılı kalır
  | 'burst_in'       // ekranın ortasında patlar, scale 0→1.2→1.0
  | 'orbit_settle';  // yörüngede dönerek küçülür, merkeze oturur

export interface ItemTheme {
  glowColor: string;
  glowColorAlt: string;
  particleColors: string[];
  particleShapes: ParticleShape[];
  overlayTint: string;
  animationStyle: ItemAnimationStyle;
  subTitle: string;
}

export const itemThemes: Record<string, ItemTheme> = {

  gold_doubloon: {
    glowColor: 'rgba(255, 200, 30, 0.95)',
    glowColorAlt: 'rgba(180, 100, 0, 0.55)',
    particleColors: ['#ffd700', '#ffb300', '#ffe57f', '#ffffff', '#ff8f00'],
    particleShapes: ['star', 'sparkle', 'diamond'],
    overlayTint: 'rgba(12, 8, 0, 0.80)',
    animationStyle: 'spin_land',
    subTitle: 'Altın kazandın! 🪙',
    // --- spin_land detayı ---
    // 1. Coin ekranın üst dışından düşer: y = -(viewportH/2 + 150) → sahneMerkezi
    //    duration: 500ms, easing: cubic-bezier(0.55, 0, 1, 0.45) (hızlanarak düşer)
    //    rotateY: 0 → 720deg (düşerken döner, para çevirme efekti)
    // 2. Yere çarpma (500ms): scale [1, 0.82, 0, 0.82, 0] — iki kez zıplar
    //    Zıplama aralarında y eksen ofseti: +8px, +4px
    //    Her zıplamada kısa vibration: x [-2, 2, -1, 1, 0], duration: 80ms
    // 3. 700ms'de sahnede asılı kalır, rotateY devam eder: 0→360deg, duration: 3s, repeat: Infinity
    // 4. Parçacıklar zıplama anında (500ms) etrafa saçılır: star+diamond ağırlıklı
    //    angle: alt yarım küre (180–360deg), altın renkli
    //    3 adet coin küçük kopyası ekranın farklı köşelerinden fırlar, sola/yukarı/sağa arc çizip solar
  },

  bubbles: {
    glowColor: 'rgba(0, 220, 240, 0.90)',
    glowColorAlt: 'rgba(150, 245, 255, 0.50)',
    particleColors: ['#00e5ff', '#80deea', '#e0f7fa', '#ffffff', '#b2ebf2'],
    particleShapes: ['bubble', 'circle', 'sparkle'],
    overlayTint: 'rgba(0, 8, 18, 0.80)',
    animationStyle: 'float_up',
    subTitle: 'Baloncuk kazandın! 🫧',
    // --- float_up detayı ---
    // 1. Asset ekranın alt dışından yükselir: y = viewportH/2 + 150 → sahneMerkezi
    //    duration: 800ms, easing: cubic-bezier(0.34, 1.56, 0.64, 1) (yaylanarak)
    //    yükselirken hafif sallanma: x [0, 6, -4, 2, 0], duration: 800ms
    // 2. Sahneye gelince: scale [1.0, 1.06, 0.98, 1.02, 1.0], duration: 400ms (yumuşak settle)
    // 3. Idle: yukarı-aşağı float [0, -12, 0], duration: 2.6s + hafif x sway [0, 4, 0, -4, 0]
    // 4. Parçacıklar gelişiyle tetiklenir (800ms): bubble şekilleri yukarı doğru yükselir
    //    Büyük → küçük sırayla fırlar (cascade), her biri farklı hızda yükselir
    //    Sahne boyunca 5-8 balonculuk ambient efekti: ekranda rastgele y=alttan başlayıp yukarı çıkar
    //    opacity: 0→0.6→0 döngüsü, duration: 2-4s arasında random, repeat: Infinity (dismiss'e kadar)
  },

  shell: {
    glowColor: 'rgba(210, 170, 255, 0.85)',
    glowColorAlt: 'rgba(255, 200, 180, 0.45)',
    particleColors: ['#e1bee7', '#f8bbd0', '#fff9c4', '#ffffff', '#ce93d8', '#ffccbc'],
    particleShapes: ['sparkle', 'star', 'bubble'],
    overlayTint: 'rgba(10, 5, 12, 0.78)',
    animationStyle: 'orbit_settle',
    subTitle: 'Deniz kabuğu kazandın! 🐚',
    // --- orbit_settle detayı ---
    // 1. Asset ekranda görünmez başlar (opacity: 0, scale: 0.3)
    //    Merkez etrafında büyük daire yörüngede döner: 1 tam tur (360deg arc)
    //    radius: 180px, duration: 900ms, easing: easeInOut
    //    Dönüş sırasında opacity: 0→1, scale: 0.3→1.1
    // 2. 900ms'de merkeze oturur: radius 180→0, scale 1.1→1.0, duration: 200ms
    // 3. Idle: çok yavaş rotate [0, 5deg, 0, -5deg, 0], duration: 4s + float [0, -8, 0]
    //    Renk geçişi glow: glowColor ↔ glowColorAlt arası, duration: 3s, repeat: Infinity
    // 4. Parçacıklar yörüngede trail bırakır (dönüş sırasında):
    //    Küçük sparkle'lar asset'in arkasından trail olarak çıkar, hemen solar (opacity 1→0, 300ms)
    //    Merkeze oturma anında (900ms): büyük sparkle patlaması, 360deg eşit dağılım
  },
};

export const defaultItemTheme: ItemTheme = {
  glowColor: 'rgba(255, 220, 80, 0.75)',
  glowColorAlt: 'rgba(255, 240, 150, 0.45)',
  particleColors: ['#ffd700', '#ffe566', '#fff4b8', '#ffffff'],
  particleShapes: ['star', 'sparkle', 'circle'],
  overlayTint: 'rgba(8, 8, 15, 0.78)',
  animationStyle: 'burst_in',
  subTitle: 'Yeni bir item kazandın! ✨',
};
```

---

## ADIM 4 — TETİKLEME KOŞULLARI

### Balık discovery tetiklemesi

```typescript
const isFirstCatch = !seenFishIds.has(fish.id);
const isTutorial = currentLevel <= 1;

if (isFirstCatch && !isTutorial) {
  seenFishIds.add(fish.id);
  setDiscoveryFish(fish);
  setFishInfoVisible(false);
} else {
  setFishInfoVisible(true);
}
```

### Item reward tetiklemesi

```typescript
// Item kazanımında her zaman çalışır
setRewardItem(item);   // overlay'i aç
// item: { id: string, name: string, imageUrl: string, quantity?: number }
```

`seenFishIds`: `Set<string>` — kalıcı storage (AsyncStorage / localStorage). Tutorial bitişinde temizlenmez.

---

## ADIM 5 — BALIK ANİMASYON AKIŞI

### Props

```typescript
interface FishDiscoveryOverlayProps {
  fish: { id: string; name: string; imageUrl: string };
  onDismiss: () => void;
}
```

### Timing (tüm balıklar için varsayılan)

| Zaman | Olay |
|---|---|
| 0ms | Blur overlay başlar, balık harekete geçer |
| 0–600ms | Blur `0px → 20px`, overlay tint belirir |
| 0–900ms | Balık giriş animasyonu (balığa özel — aşağı bakınız) |
| 900ms | Balık durur, `scale 1.0→1.08→1.0` bounce |
| 900ms | Parçacıklar patlar |
| 1100ms | Balık adı maskeleme ile açılır |
| 1300ms | Alt başlık maskeleme ile açılır |
| 2000ms | "Devam etmek için dokun" belirir, opacity nefes alır |
| Dokunma | Tümü `250ms` içinde solar → popup görünür |

### Varsayılan giriş (sağdan gelme)

```
x: viewportWidth + 320px → 0
duration: 900ms
easing: cubic-bezier(0.25, 0.46, 0.45, 0.94)
rotate: -6deg → 0deg
```

### Özel giriş animasyonları

```typescript
// tide_fish — aşağıdan yukarıya süzülme
y: viewportHeight + 200 → 0
duration: 950ms
easing: cubic-bezier(0.34, 1.56, 0.64, 1)
rotate: 8deg → 0deg

// zap_fish — yukarıdan elektrik düşüşü
y: -(viewportHeight/2 + 200) → 0
duration: 600ms
easing: cubic-bezier(0.36, 0.07, 0.19, 0.97)
// 600ms'de bounce: scale [1, 1.15, 0.92, 1.06, 1.0], duration: 400ms
// aynı anda ekran flash: overlayTint üzerine beyaz katman opacity 0→0.3→0, duration: 80ms
```

### Idle animasyonları

```typescript
// float
y: [0, -14, 0], duration: 2.8s, ease: easeInOut, repeat: Infinity

// drift
x: [0, 8, 0, -8, 0], y: [0, -10, 0], duration: 3.4s, ease: easeInOut, repeat: Infinity

// pulse
scale: [1, 1.04, 1], y: [0, -10, 0], duration: 2.4s, ease: easeInOut, repeat: Infinity

// zap_fish pulse — daha hızlı
scale: [1, 1.06, 1], y: [0, -8, 0], duration: 1.6s, ease: easeInOut, repeat: Infinity
```

### Balığa özel idle ek animasyonlar

```typescript
// leaf_fish + sakura_fish: drift ile paralel rotate döngüsü
leaf_fish:   rotate: [0, -3, 0, 3, 0], duration: 3.4s
sakura_fish: rotate: [0, -2, 0, 2, 0], duration: 4.0s

// tide_fish: drift ile paralel dalga nefesi
scale: [1, 1.02, 0.98, 1], duration: 2.2s

// lava_fish: glow boxShadow intensity nefesi
glowColor opacity: 0.70 → 1.0 → 0.70, duration: 1.8s

// mushroom_fish: sahne üzerinde 3-4 sparkle ambient
opacity: 0.3 → 0.8 → 0.3, duration: random 1.2-2.0s, repeat: Infinity
```

### Glow efekti

```typescript
// balık üzerine drop-shadow
filter: `drop-shadow(0 0 22px ${theme.glowColor}) drop-shadow(0 0 44px ${theme.glowColorAlt})`

// nefes için balık etrafına absolute div, box-shadow animasyonu:
boxShadow: [
  `0 0 30px 10px ${theme.glowColor}`,
  `0 0 55px 20px ${theme.glowColorAlt}`,
  `0 0 30px 10px ${theme.glowColor}`,
]
duration: 2s, repeat: Infinity
```

### FishNameReveal — maskeleme tekniği

```tsx
<div style={{ position: 'relative', overflow: 'hidden' }}>
  <h2>{fish.name}</h2>
  <motion.div
    style={{ position: 'absolute', inset: 0, background: theme.overlayTint }}
    initial={{ scaleX: 1, originX: 1 }}
    animate={{ scaleX: 0 }}
    transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1], delay: 1.1 }}
  />
</div>
// Alt başlık: aynı teknik, delay: 1.3
```

### FishDiscoveryParticles

```typescript
interface Particle {
  id: number;
  x: number; y: number;       // başlangıç: ekran merkezi
  angle: number;               // 0-360 (balığa özel bias aşağıda)
  distance: number;            // 80-200px
  size: number;                // 5-16px
  color: string;               // theme.particleColors'tan random
  shape: ParticleShape;
  duration: number;            // 700-1300ms
  delay: number;               // 0-150ms
  rotate?: number;             // leaf/sakura/tide: -180→180deg
}
// 20-28 parçacık, canvas yok — absolute div/span
// temel hareket: translate(cos(angle)*distance, sin(angle)*distance) + scale 1→0 + opacity 1→0

// Balığa özel parçacık davranışları:
// lava_fish:     angle 0–180deg, bazıları scale-up+fade (kor patlaması), duration 400-800ms (hızlı)
// leaf_fish:     rotate ile döner, aşağı-ağırlıklı arc, duration 900-1400ms (yavaş, gravity)
// moon_fish:     translate yok — yerinde opacity 0→1→0, duration max 1300ms
// mushroom_fish: 2 aşamalı — 0–90deg grubu önce (spor), 90-360deg grubu 150ms sonra
// sakura_fish:   angle 180-360deg (geriye saçılma), rotate ile döner, duration 800-1200ms
// tide_fish:     bubble ağırlıklı, angle 270-360+0-90deg (yukarı), rotate ile döner
// zap_fish:      360deg eşit, distance 120-240px (geniş), duration 400-700ms (çok hızlı)
```

---

## ADIM 6 — ITEM ANİMASYON AKIŞI

### Props

```typescript
interface ItemRewardOverlayProps {
  item: { id: string; name: string; imageUrl: string; quantity?: number };
  onDismiss: () => void;
}
```

### Genel timing

| Zaman | Olay |
|---|---|
| 0ms | Overlay tint belirir (0–400ms) |
| 0ms | Item giriş animasyonu başlar (animationStyle'a göre) |
| giriş_sonu | Parçacık patlaması |
| giriş_sonu + 200ms | Item adı maskeleme ile açılır |
| giriş_sonu + 400ms | Alt başlık + miktar açılır |
| giriş_sonu + 1200ms | "Devam etmek için dokun" belirir |
| Dokunma | Tümü 250ms içinde solar |

### burst_in (default)

```typescript
// Ekran ortasında hiçten patlar
scale: 0 → 1.2 → 1.0
opacity: 0 → 1
duration: 500ms
easing: cubic-bezier(0.34, 1.56, 0.64, 1)
// Aynı anda parçacık patlaması: 360deg eşit dağılım
```

### Animasyon stilleri (itemThemes.ts'deki yorumlar geçerli)

Her item'ın `animationStyle` değerine göre `ItemRewardOverlay` doğru animasyonu çalıştırır.
Detaylı timing ve hareket değerleri `itemThemes.ts` yorum satırlarında tanımlıdır — buraya tekrar yazılmadı.

### Item idle (sahneye yerleştikten sonra)

```typescript
// spin_land (gold_doubloon): rotateY 0→360, duration: 3s, repeat: Infinity
// float_up (bubbles): y [0, -12, 0] + x [0, 4, 0, -4, 0], duration: 2.6s
// orbit_settle (shell): rotate [0, 5, 0, -5, 0] + y [0, -8, 0], duration: 4s
//                       + glow renk geçişi: glowColor↔glowColorAlt, duration: 3s
// burst_in (default): y [0, -10, 0], duration: 2.8s
```

### ItemNameReveal

```tsx
// Balıkla aynı maskeleme tekniği
// delay: giriş animasyonu süresi + 200ms
// miktar varsa (quantity > 1): "x{quantity}" badge, delay +100ms sonra scale 0→1.1→1.0
```

---

## ADIM 7 — ÇIKIŞ (balık ve item için aynı)

```typescript
// onPointerDown tetikler
// 1. Overlay + asset: opacity 1→0, duration: 280ms
// 2. blur: 20px→0px, duration: 300ms
// 3. Unmount sonrası:
//    - Balık: setFishInfoVisible(true), popup opacity 0→1, 200ms
//    - Item: bir sonraki akış (queue varsa sıradaki item, yoksa kapat)
```

### Item queue

```typescript
// Birden fazla item aynı anda kazanılırsa sırayla oynatılır
// Her dismiss sonrası sıradaki item animasyonu başlar, 150ms gecikme ile
const itemQueue: RewardItem[] = [];
```

---

## GENEL KURALLAR

- `prefers-reduced-motion` aktifse: her şey direkt `opacity 0→1`, parçacık yok, yazı fade-in
- Animasyon süresince overlay dışına tıklanamaz
- `canvas` kullanılmaz — tüm parçacıklar absolute div/span
- Magic number yok — tüm timing sabitleri ilgili theme dosyasında
- Framer Motion `AnimatePresence` ile mount/unmount
- `useFishDiscoveryAnimation` hook:
  ```typescript
  { phase: 'entering' | 'idle' | 'exiting'; isAnimating: boolean; dismiss: () => void; }
  ```
- `useItemRewardAnimation` hook:
  ```typescript
  { phase: 'entering' | 'idle' | 'exiting'; isAnimating: boolean; dismiss: () => void; queue: RewardItem[]; }
  ```
