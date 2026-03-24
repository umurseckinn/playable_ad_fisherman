# Oyun Ici Ekonomi Veri Dokumani

Bu dosya sadece mevcut kodda bulunan degerleri ve kod satirlarini toplar.

## 1. PARA SISTEMI

### 1.1 Kaynak dosyalar

- `client/src/game/storage.ts`
- `client/src/pages/Game.tsx`
- `client/src/game/types.ts`

### 1.2 Coin turleri ve kod tanimlari

```ts
// client/src/game/types.ts
export interface GameState {
  score: number;
  ...
  coins: number;            // Currency earned in this run
  ...
}
```

```ts
// client/src/game/storage.ts
const K = {
  permanentCoins: 'fj_permanentCoins',
  ...
  passCards: 'fj_passCards',
  adFree: 'fj_adFree',
  ...
};
```

```ts
// client/src/game/storage.ts
export function getPermanentCoins(): number {
  return getNum(K.permanentCoins, 0);
}

export function setPermanentCoins(value: number) {
  setNum(K.permanentCoins, Math.max(0, value));
}

export function getPassCards(): number {
  return getNum(K.passCards, 0);
}
```

### 1.3 Oyuncu baslangic coin miktari

```ts
// client/src/game/storage.ts
export function getPermanentCoins(): number {
  return getNum(K.permanentCoins, 0);
}
```

```ts
// client/src/pages/Game.tsx
const [score, setScore] = useState(0);
```

```ts
// client/src/pages/Game.tsx
const initialState: GameState = {
  score,
  ...
  coins: score,
  ...
};
```

### 1.4 Session kazanci -> permanent coin aktarimi

```ts
// client/src/game/storage.ts
/** Called whenever sessionCoins increase. Auto-transfers 30% to permanent. */
export function addSessionEarning(amount: number): number {
  const transfer = Math.round(Math.max(0, amount) * 0.30);
  if (transfer > 0) {
    setPermanentCoins(getPermanentCoins() + transfer);
  }
  return transfer;
}
```

### 1.5 Checkpoint / level bonus coin

Arama sonucu: `rg -n "Gemini|starting bonus|start bonus|bonus coin|checkpoint bonus|level bonus" client/src`

Eslesme yok.

### 1.6 Baslanan level'a gore ekstra para formulu

Arama sonucu: `rg -n "Gemini|starting bonus|start bonus|selectedStartLevel.*score" client/src`

Eslesme yok.

### 1.7 Baslangic level secim mantigi

```ts
// client/src/game/storage.ts
export function getStartLevelForMode(): number {
  if (getAdminMode()) {
    return getSelectedStartLevel();
  }
  const unlocked = getUserUnlockedLevel();
  const selected = getUserSelectedStartLevel();
  const tutorialDone = isTutorialCompleted();

  if (!tutorialDone) return 1;

  // If tutorial done, we should be at least at level 2
  // We prefer the user's last selection if valid, otherwise the highest unlocked
  if (selected > 1 && selected <= unlocked) {
    return selected;
  }
  return unlocked;
}
```

## 2. LEVEL & PROGRESSION

### 2.1 Kaynak dosyalar

- `client/src/game/GameEngine.ts`
- `client/src/game/storage.ts`
- `client/src/pages/Home.tsx`

### 2.2 Toplam level sayisi

```ts
// client/src/pages/Home.tsx
{Array.from({ length: 100 }, (_, i) => i + 1).map(num => {
  const internalLevel = num;
  ...
  {isTutorial ? "Tut" : num - 1}
})}
```

```ts
// client/src/game/GameEngine.ts
export const LEVEL_CONFIG: Record<number, {
  duration: number;
  region: number;
  fuelCost: number;
  storageCapacity?: number;
  seaColor: string;
  skyColor: { top: string; bottom: string };
  weatherWeights: Record<string, number>;
  fish: FishClass[];
  obstacles: { sea_kelp: number; sea_rock: number; coral: number; anchor: number };
  dynamic: FishClass[];
  curse?: CurseType;
}> = {
  1: { duration: 50, region: 1, fuelCost: 25, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura'], obstacles: { sea_kelp: 0, sea_rock: 0, coral: 0, anchor: 0 }, dynamic: ['shell'] },
  2: { duration: 50, region: 1, fuelCost: 28, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap'], obstacles: { sea_kelp: 0, sea_rock: 0, coral: 0, anchor: 0 }, dynamic: ['shell'] },
  3: { duration: 50, region: 1, fuelCost: 32, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap'], obstacles: { sea_kelp: 1, sea_rock: 0, coral: 0, anchor: 0 }, dynamic: ['shell'] },
  4: { duration: 49, region: 1, fuelCost: 36, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy'], obstacles: { sea_kelp: 1, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell'] },
  5: { duration: 49, region: 1, fuelCost: 42, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy'], obstacles: { sea_kelp: 1, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  6: { duration: 47, region: 1, fuelCost: 48, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 0.6, cloudy: 0.4 }, fish: ['bubble', 'sakura', 'zap', 'candy'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell'] },
  7: { duration: 52, region: 1, fuelCost: 44, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#abd8eaff', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy'], obstacles: { sea_kelp: 1, sea_rock: 0, coral: 0, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  8: { duration: 48, region: 1, fuelCost: 55, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#81D4FA', bottom: '#E0F7FA' }, weatherWeights: { sunny: 0.5, cloudy: 0.5 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  9: { duration: 46, region: 1, fuelCost: 62, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#81D4FA', bottom: '#E0F7FA' }, weatherWeights: { sunny: 0.5, cloudy: 0.5 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon'], obstacles: { sea_kelp: 2, sea_rock: 2, coral: 0, anchor: 0 }, dynamic: ['shell'] },
  10: { duration: 52, region: 1, fuelCost: 58, storageCapacity: 10, seaColor: '#29B6F6', skyColor: { top: '#87CEEB', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  11: { duration: 48, region: 1, fuelCost: 68, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#81D4FA', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 0, anchor: 1 }, dynamic: ['shell', 'sunken_boat'] },
  12: { duration: 47, region: 1, fuelCost: 72, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#81D4FA', bottom: '#E0F7FA' }, weatherWeights: { sunny: 0.6, cloudy: 0.4 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 0, anchor: 1 }, dynamic: ['shell', 'sunken_boat'] },
  13: { duration: 53, region: 1, fuelCost: 62, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#81D4FA', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava'], obstacles: { sea_kelp: 1, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  14: { duration: 46, region: 1, fuelCost: 78, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#B0BEC5', bottom: '#E0F7FA' }, weatherWeights: { rainy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide'], obstacles: { sea_kelp: 2, sea_rock: 2, coral: 0, anchor: 1 }, dynamic: ['shell'] },
  15: { duration: 46, region: 1, fuelCost: 82, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#81D4FA', bottom: '#E0F7FA' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 2, anchor: 1 }, dynamic: ['shell'] },
  16: { duration: 48, region: 1, fuelCost: 86, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#78909C', bottom: '#E0F7FA' }, weatherWeights: { sunny: 0.4, cloudy: 0.6 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf'], obstacles: { sea_kelp: 3, sea_rock: 1, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  17: { duration: 47, region: 1, fuelCost: 90, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#78909C', bottom: '#E0F7FA' }, weatherWeights: { sunny: 0.4, cloudy: 0.6 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'sunken_boat', 'shark_skeleton'] },
  18: { duration: 47, region: 1, fuelCost: 94, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#78909C', bottom: '#E0F7FA' }, weatherWeights: { rainy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  19: { duration: 45, region: 1, fuelCost: 98, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#546E7A', bottom: '#E0F7FA' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 1 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  20: { duration: 58, region: 1, fuelCost: 120, storageCapacity: 10, seaColor: '#26C6DA', skyColor: { top: '#546E7A', bottom: '#E0F7FA' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal'], obstacles: { sea_kelp: 4, sea_rock: 2, coral: 2, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  21: { duration: 48, region: 2, fuelCost: 160, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#FFF9C4', bottom: '#FFAB91' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  22: { duration: 47, region: 2, fuelCost: 163, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#FFF9C4', bottom: '#FFAB91' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'sunken_boat'] },
  23: { duration: 43, region: 2, fuelCost: 166, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#B0BEC5', bottom: '#FFAB91' }, weatherWeights: { rainy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal'], obstacles: { sea_kelp: 2, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon'] },
  24: { duration: 54, region: 2, fuelCost: 152, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#FFF9C4', bottom: '#FFAB91' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 0, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  25: { duration: 48, region: 2, fuelCost: 170, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#CFD8DC', bottom: '#FFAB91' }, weatherWeights: { sunny: 0.4, cloudy: 0.6 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 1 }, dynamic: ['shell', 'gold_doubloon', 'shark_skeleton'] },
  26: { duration: 47, region: 2, fuelCost: 173, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#CFD8DC', bottom: '#FFAB91' }, weatherWeights: { sunny: 0.4, cloudy: 0.6 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'sunken_boat', 'shark_skeleton'] },
  27: { duration: 47, region: 2, fuelCost: 176, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#B0BEC5', bottom: '#FFAB91' }, weatherWeights: { rainy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool'] },
  28: { duration: 46, region: 2, fuelCost: 179, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#FFF9C4', bottom: '#FFAB91' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 3, anchor: 1 }, dynamic: ['shell', 'sunken_boat'] },
  29: { duration: 54, region: 2, fuelCost: 160, storageCapacity: 10, seaColor: '#0288D1', skyColor: { top: '#e4db86ff', bottom: '#FFAB91' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  30: { duration: 58, region: 2, fuelCost: 200, storageCapacity: 10, seaColor: '#0277BD', skyColor: { top: '#546E7A', bottom: '#FFAB91' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom'], obstacles: { sea_kelp: 4, sea_rock: 2, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  31: { duration: 48, region: 3, fuelCost: 210, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#546E7A' }, weatherWeights: { sunny: 0.3, cloudy: 0.7 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  32: { duration: 47, region: 3, fuelCost: 214, storageCapacity: 10, seaColor: '#0a5995ff', skyColor: { top: '#263238', bottom: '#546E7A' }, weatherWeights: { sunny: 0.3, cloudy: 0.7 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 1 }, dynamic: ['shell', 'gold_doubloon'] },
  33: { duration: 44, region: 3, fuelCost: 217, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#37474F' }, weatherWeights: { rainy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom'], obstacles: { sea_kelp: 4, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  34: { duration: 54, region: 3, fuelCost: 198, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#78909C' }, weatherWeights: { sunny: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom'], obstacles: { sea_kelp: 2, sea_rock: 1, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  35: { duration: 48, region: 3, fuelCost: 220, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#546E7A' }, weatherWeights: { sunny: 0.3, cloudy: 0.7 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 2, coral: 2, anchor: 1 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  36: { duration: 46, region: 3, fuelCost: 223, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#37474F' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  37: { duration: 47, region: 3, fuelCost: 226, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#546E7A' }, weatherWeights: { sunny: 0.3, cloudy: 0.7 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  38: { duration: 46, region: 3, fuelCost: 229, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#37474F' }, weatherWeights: { rainy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 2, coral: 3, anchor: 1 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  39: { duration: 44, region: 3, fuelCost: 232, storageCapacity: 10, seaColor: '#01579B', skyColor: { top: '#263238', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  40: { duration: 60, region: 3, fuelCost: 260, storageCapacity: 10, seaColor: '#0D47A1', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 3, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  41: { duration: 48, region: 4, fuelCost: 270, storageCapacity: 10, seaColor: '#112942ff', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  42: { duration: 47, region: 4, fuelCost: 273, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  43: { duration: 46, region: 4, fuelCost: 276, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 3, anchor: 1 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  44: { duration: 54, region: 4, fuelCost: 255, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#263238', bottom: '#37474F' }, weatherWeights: { sunny: 0.2, cloudy: 0.8 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  45: { duration: 48, region: 4, fuelCost: 280, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 3, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  46: { duration: 46, region: 4, fuelCost: 283, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 4, coral: 3, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  47: { duration: 47, region: 4, fuelCost: 286, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#263238', bottom: '#37474F' }, weatherWeights: { sunny: 0.1, cloudy: 0.9 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  48: { duration: 46, region: 4, fuelCost: 289, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 3, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  49: { duration: 44, region: 4, fuelCost: 292, storageCapacity: 10, seaColor: '#0D2137', skyColor: { top: '#1A237E', bottom: '#263238' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 4, coral: 4, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  50: { duration: 62, region: 4, fuelCost: 320, storageCapacity: 10, seaColor: '#0A1929', skyColor: { top: '#0D1B2A', bottom: '#1B263B' }, weatherWeights: { stormy: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  51: { duration: 50, region: 5, fuelCost: 330, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 4, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  52: { duration: 48, region: 5, fuelCost: 333, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 4, coral: 3, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  53: { duration: 55, region: 5, fuelCost: 315, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  54: { duration: 48, region: 5, fuelCost: 336, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 4, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  55: { duration: 47, region: 5, fuelCost: 339, seaColor: '#241157ff', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 3, coral: 5, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  56: { duration: 47, region: 5, fuelCost: 342, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 5, sea_rock: 4, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  57: { duration: 46, region: 5, fuelCost: 345, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 3, anchor: 3 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  58: { duration: 46, region: 5, fuelCost: 348, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 4, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  59: { duration: 45, region: 5, fuelCost: 352, seaColor: '#120040', skyColor: { top: '#0D0028', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  60: { duration: 65, region: 5, fuelCost: 380, seaColor: '#1A0040', skyColor: { top: '#120030', bottom: '#004D40' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  61: { duration: 50, region: 6, fuelCost: 390, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 4, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  62: { duration: 48, region: 6, fuelCost: 393, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 4, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'heavy_waters' },
  63: { duration: 48, region: 6, fuelCost: 396, seaColor: '#4a081fff', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 3, anchor: 2 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'], curse: 'fast_current' },
  64: { duration: 55, region: 6, fuelCost: 375, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'], curse: 'none' },
  65: { duration: 48, region: 6, fuelCost: 400, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'], curse: 'blind_spot' },
  66: { duration: 48, region: 6, fuelCost: 403, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 4, coral: 4, anchor: 2 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'reverse_current' },
  67: { duration: 47, region: 6, fuelCost: 406, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'double_damage' },
  68: { duration: 55, region: 6, fuelCost: 385, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 3, sea_rock: 2, coral: 1, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'], curse: 'none' },
  69: { duration: 47, region: 6, fuelCost: 410, seaColor: '#2D0010', skyColor: { top: '#1A0008', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'economic_crisis' },
  70: { duration: 68, region: 6, fuelCost: 430, seaColor: '#3D0018', skyColor: { top: '#250010', bottom: '#4A0E0E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 5, coral: 5, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  71: { duration: 50, region: 7, fuelCost: 440, seaColor: '#475656ff', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 6, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'none' },
  72: { duration: 48, region: 7, fuelCost: 443, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'chain_reaction' },
  73: { duration: 48, region: 7, fuelCost: 446, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'], curse: 'invisible_fish' },
  74: { duration: 55, region: 7, fuelCost: 420, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'], curse: 'none' },
  75: { duration: 48, region: 7, fuelCost: 450, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 5, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'], curse: 'countdown' },
  76: { duration: 48, region: 7, fuelCost: 453, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'reverse_market' },
  77: { duration: 47, region: 7, fuelCost: 456, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'skeleton_army' },
  78: { duration: 55, region: 7, fuelCost: 430, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'none' },
  79: { duration: 46, region: 7, fuelCost: 458, seaColor: '#001A1A', skyColor: { top: '#001226', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 5, coral: 5, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'random_curse' },
  80: { duration: 70, region: 7, fuelCost: 480, seaColor: '#002020', skyColor: { top: '#001830', bottom: '#4A148C' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 6, coral: 5, anchor: 4 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  81: { duration: 50, region: 8, fuelCost: 490, seaColor: '#67551cff', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 5, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  82: { duration: 48, region: 8, fuelCost: 493, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 5, anchor: 3 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'combo_1' },
  83: { duration: 47, region: 8, fuelCost: 496, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 5, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'], curse: 'combo_2' },
  84: { duration: 55, region: 8, fuelCost: 470, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'] },
  85: { duration: 35, region: 8, fuelCost: 500, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  86: { duration: 48, region: 8, fuelCost: 503, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 5, coral: 4, anchor: 3 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'reverse_weight' },
  87: { duration: 47, region: 8, fuelCost: 506, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 7, sea_rock: 6, coral: 5, anchor: 3 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'fish_escape' },
  88: { duration: 54, region: 8, fuelCost: 480, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'none' },
  89: { duration: 46, region: 8, fuelCost: 508, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 6, coral: 5, anchor: 4 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'combo_3' },
  90: { duration: 72, region: 8, fuelCost: 530, seaColor: '#201A00', skyColor: { top: '#150F00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 9, sea_rock: 6, coral: 6, anchor: 4 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  91: { duration: 50, region: 8, fuelCost: 540, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 6, coral: 5, anchor: 4 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
  92: { duration: 48, region: 8, fuelCost: 543, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 6, coral: 5, anchor: 4 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'time_bomb' },
  93: { duration: 47, region: 8, fuelCost: 546, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 8, sea_rock: 6, coral: 6, anchor: 4 }, dynamic: ['shell', 'gold_doubloon', 'whirlpool', 'shark_skeleton'], curse: 'dark_matter' },
  94: { duration: 55, region: 8, fuelCost: 520, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 4, sea_rock: 3, coral: 2, anchor: 0 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat'], curse: 'none' },
  95: { duration: 47, region: 8, fuelCost: 550, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 9, sea_rock: 6, coral: 6, anchor: 4 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'final_1' },
  96: { duration: 46, region: 8, fuelCost: 553, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 9, sea_rock: 6, coral: 6, anchor: 4 }, dynamic: ['shell', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'final_2' },
  97: { duration: 46, region: 8, fuelCost: 556, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 9, sea_rock: 7, coral: 6, anchor: 5 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'final_3' },
  98: { duration: 45, region: 8, fuelCost: 558, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 9, sea_rock: 7, coral: 6, anchor: 5 }, dynamic: ['shell', 'sunken_boat', 'gold_doubloon', 'whirlpool', 'shark_skeleton'] },
  99: { duration: 48, region: 8, fuelCost: 560, seaColor: '#1A1400', skyColor: { top: '#0D0D00', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 9, sea_rock: 7, coral: 7, anchor: 5 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'], curse: 'one_chance' },
  100: { duration: 75, region: 8, fuelCost: 600, seaColor: '#252000', skyColor: { top: '#1A1800', bottom: '#4E342E' }, weatherWeights: { magic: 1 }, fish: ['bubble', 'sakura', 'zap', 'candy', 'moon', 'lava', 'tide', 'leaf', 'crystal', 'galaxy', 'mushroom', 'king'], obstacles: { sea_kelp: 10, sea_rock: 7, coral: 7, anchor: 5 }, dynamic: ['shell', 'gold_doubloon', 'sunken_boat', 'whirlpool', 'shark_skeleton'] },
};

Object.entries(LEVEL_CONFIG).forEach(([levelKey, config]) => {
  const level = Number(levelKey);
  const blockIndex = Math.floor((level - 1) / 5);
  const blockStart = blockIndex * 5 + 1;
  const progress = (level - blockStart) / 4;
  const regionIndex = Math.floor((level - 1) / 20);
  const saw = 0.85 + progress * 0.3;
  const region = 1 + regionIndex * 0.12;
  const block = 1 + blockIndex * 0.02;
  const multiplier = saw * region * block;
  config.fuelCost = Math.max(1, Math.round(config.fuelCost * 1.6 * multiplier));
});
```

### 2.3 Checkpoint / baslanabilir level mantigi

```ts
// client/src/game/storage.ts
export function updateMaxLevelReached(level: number) {
  if (getAdminMode()) {
    console.log(`[AdminMode] Level ${level} passed, but user progress not updated.`);
    return;
  }

  const currentMax = getMaxLevelReached();
  if (level > currentMax) {
    setNum(K.maxLevelReached, level);
    updateUserUnlockedLevel(level + 1);
  }
}

export function updateUserUnlockedLevel(level: number) {
  const clamped = Math.min(100, Math.max(1, Math.floor(level)));
  setNum(K.userUnlockedLevel, Math.max(getUserUnlockedLevel(), clamped));
}
```

```ts
// client/src/pages/Home.tsx
const isLocked = !isAdminMode && internalLevel > userUnlockedLevel;
```

Arama sonucu: `her 5 levelda 1 checkpoint` seklinde ayri bir kural eslesmesi bulunmadi. Yukaridaki kodda unlock mantigi `level + 1` olarak yaziliyor.

### 2.4 Spawn sayisi / spawn mantigi / spawn agirliklari

```ts
// client/src/game/GameEngine.ts
private spawnFishes(deltaTime: number) {
  if (this.isArriving) return;
  if (this.state.level === 1) return;

  const levelConfig = LEVEL_CONFIG[this.state.level];
  if (!levelConfig) return;
  const maxEntities = Math.min(120, 30 + this.state.level * 1.2);
  if (this.state.fishes.length >= maxEntities) return;
  const weatherSpawnMultiplier = this.state.weather === 'cloudy' ? 1.1 : this.state.weather === 'magic' ? 1.25 : 1;
  const densityRatio = this.state.fishes.length / maxEntities;
  const spawnChance = (0.012 + this.state.level * 0.003) * weatherSpawnMultiplier * Math.max(0.35, 1 - densityRatio);
  ...
}
```

```ts
// client/src/game/GameEngine.ts
// Fish spawn weights by level
this.levelSpawnWeights = {
  1: { bubble: 95, sakura: 70 },
  2: { bubble: 88, sakura: 72, zap: 18 },
  3: { bubble: 85, sakura: 70, zap: 25 },
  4: { bubble: 82, sakura: 68, zap: 30, candy: 12 },
  5: { bubble: 78, sakura: 65, zap: 35, candy: 30 },
  6: { bubble: 72, sakura: 60, zap: 45, candy: 28 },
  7: { bubble: 80, sakura: 68, zap: 38, candy: 28 },
  8: { bubble: 68, sakura: 58, zap: 42, candy: 28, moon: 12 },
  9: { bubble: 65, sakura: 55, zap: 42, candy: 32, moon: 16 },
  10: { bubble: 72, sakura: 62, zap: 40, candy: 30, moon: 18 },
  11: { bubble: 62, sakura: 55, zap: 44, candy: 28, moon: 18, lava: 8 },
  12: { bubble: 60, sakura: 52, zap: 44, candy: 28, moon: 20, lava: 18 },
  13: { bubble: 72, sakura: 62, zap: 40, candy: 30, moon: 20, lava: 15 },
  14: { bubble: 58, sakura: 50, zap: 44, candy: 26, moon: 20, lava: 18, tide: 12 },
  15: { bubble: 56, sakura: 49, zap: 43, candy: 26, moon: 20, lava: 18, tide: 14 },
  16: { bubble: 54, sakura: 47, zap: 43, candy: 25, moon: 21, lava: 18, tide: 15, leaf: 6 },
  17: { bubble: 52, sakura: 46, zap: 43, candy: 25, moon: 21, lava: 18, tide: 15, leaf: 7 },
  18: { bubble: 50, sakura: 44, zap: 43, candy: 25, moon: 21, lava: 19, tide: 16, leaf: 8 },
  19: { bubble: 48, sakura: 43, zap: 43, candy: 25, moon: 21, lava: 19, tide: 16, leaf: 8 },
  20: { bubble: 46, sakura: 42, zap: 43, candy: 25, moon: 22, lava: 19, tide: 16, leaf: 9, crystal: 4 },
  21: { bubble: 44, sakura: 40, zap: 43, candy: 26, moon: 22, lava: 19, tide: 16, leaf: 9, crystal: 5 },
  22: { bubble: 42, sakura: 38, zap: 43, candy: 25, moon: 22, lava: 20, tide: 17, leaf: 10, crystal: 6 },
  23: { bubble: 40, sakura: 36, zap: 48, candy: 24, moon: 22, lava: 20, tide: 22, leaf: 10, crystal: 6 },
  24: { bubble: 46, sakura: 43, zap: 40, candy: 28, moon: 23, lava: 19, tide: 16, leaf: 11, crystal: 6 },
  25: { bubble: 40, sakura: 36, zap: 42, candy: 24, moon: 23, lava: 20, tide: 17, leaf: 11, crystal: 7, galaxy: 5 },
  26: { bubble: 38, sakura: 34, zap: 42, candy: 24, moon: 23, lava: 21, tide: 17, leaf: 11, crystal: 7, galaxy: 6 },
  27: { bubble: 38, sakura: 34, zap: 42, candy: 24, moon: 23, lava: 21, tide: 17, leaf: 11, crystal: 7, galaxy: 6 },
  28: { bubble: 38, sakura: 34, zap: 41, candy: 24, moon: 23, lava: 21, tide: 17, leaf: 12, crystal: 8, galaxy: 6 },
  29: { bubble: 45, sakura: 41, zap: 40, candy: 28, moon: 23, lava: 19, tide: 15, leaf: 12, crystal: 7, galaxy: 5 },
  30: { bubble: 36, sakura: 32, zap: 42, candy: 24, moon: 23, lava: 21, tide: 17, leaf: 12, crystal: 9, galaxy: 7, mushroom: 3 },
  31: { bubble: 36, sakura: 32, zap: 41, candy: 23, moon: 23, lava: 21, tide: 17, leaf: 12, crystal: 10, galaxy: 7, mushroom: 5 },
  32: { bubble: 34, sakura: 30, zap: 41, candy: 32, moon: 23, lava: 21, tide: 17, leaf: 13, crystal: 10, galaxy: 7, mushroom: 5 },
  33: { bubble: 33, sakura: 30, zap: 45, candy: 23, moon: 23, lava: 22, tide: 20, leaf: 13, crystal: 10, galaxy: 8, mushroom: 5 },
  34: { bubble: 42, sakura: 38, zap: 40, candy: 28, moon: 23, lava: 20, tide: 16, leaf: 13, crystal: 9, galaxy: 7, mushroom: 5 },
  35: { bubble: 33, sakura: 30, zap: 41, candy: 23, moon: 23, lava: 22, tide: 17, leaf: 13, crystal: 11, galaxy: 8, mushroom: 6, king: 2 },
  36: { bubble: 31, sakura: 28, zap: 41, candy: 23, moon: 23, lava: 22, tide: 17, leaf: 13, crystal: 11, galaxy: 8, mushroom: 6, king: 3 },
  37: { bubble: 31, sakura: 28, zap: 41, candy: 23, moon: 23, lava: 22, tide: 17, leaf: 13, crystal: 11, galaxy: 8, mushroom: 12 },
  38: { bubble: 30, sakura: 27, zap: 41, candy: 22, moon: 23, lava: 22, tide: 17, leaf: 13, crystal: 11, galaxy: 14, mushroom: 7, king: 3 },
  39: { bubble: 29, sakura: 26, zap: 41, candy: 22, moon: 23, lava: 22, tide: 17, leaf: 13, crystal: 11, galaxy: 9, mushroom: 7, king: 4 },
  40: { bubble: 28, sakura: 25, zap: 41, candy: 22, moon: 23, lava: 22, tide: 17, leaf: 13, crystal: 12, galaxy: 10, mushroom: 8, king: 5 },
  41: { bubble: 27, sakura: 24, zap: 41, candy: 22, moon: 23, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 10, mushroom: 8, king: 5 },
  42: { bubble: 26, sakura: 23, zap: 41, candy: 21, moon: 23, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 10, mushroom: 9, king: 5 },
  43: { bubble: 26, sakura: 22, zap: 41, candy: 28, moon: 22, lava: 22, tide: 17, leaf: 14, crystal: 13, galaxy: 10, mushroom: 9, king: 5 },
  44: { bubble: 32, sakura: 29, zap: 40, candy: 28, moon: 23, lava: 21, tide: 16, leaf: 14, crystal: 12, galaxy: 9, mushroom: 8, king: 4 },
  45: { bubble: 25, sakura: 22, zap: 41, candy: 21, moon: 23, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 11, mushroom: 9, king: 8 },
  46: { bubble: 24, sakura: 21, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 11, mushroom: 10, king: 8 },
  47: { bubble: 24, sakura: 21, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 11, mushroom: 18, king: 7 },
  48: { bubble: 23, sakura: 21, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 16, mushroom: 10, king: 8 },
  49: { bubble: 22, sakura: 20, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 13, galaxy: 11, mushroom: 10, king: 9 },
  50: { bubble: 21, sakura: 19, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 14, galaxy: 12, mushroom: 11, king: 10 },
  51: { bubble: 20, sakura: 18, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 14, galaxy: 13, mushroom: 11, king: 10 },
  52: { bubble: 19, sakura: 17, zap: 40, candy: 21, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 14, galaxy: 13, mushroom: 11, king: 11 },
  53: { bubble: 26, sakura: 24, zap: 39, candy: 26, moon: 23, lava: 21, tide: 17, leaf: 14, crystal: 13, galaxy: 12, mushroom: 10, king: 8 },
  54: { bubble: 18, sakura: 16, zap: 40, candy: 20, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 14, galaxy: 13, mushroom: 11, king: 14 },
  55: { bubble: 18, sakura: 16, zap: 40, candy: 20, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 14, galaxy: 13, mushroom: 12, king: 11 },
  56: { bubble: 17, sakura: 15, zap: 40, candy: 20, moon: 22, lava: 23, tide: 18, leaf: 13, crystal: 14, galaxy: 18, mushroom: 12, king: 11 },
  57: { bubble: 17, sakura: 15, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 13, mushroom: 12, king: 12 },
  58: { bubble: 16, sakura: 15, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 14, mushroom: 12, king: 13 },
  59: { bubble: 16, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 14, mushroom: 13, king: 13 },
  60: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  61: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  62: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  63: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  64: { bubble: 22, sakura: 20, zap: 38, candy: 26, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 14, galaxy: 13, mushroom: 12, king: 12 },
  65: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  66: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  67: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  68: { bubble: 23, sakura: 21, zap: 38, candy: 26, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 14, galaxy: 13, mushroom: 12, king: 13 },
  69: { bubble: 15, sakura: 14, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 15, galaxy: 15, mushroom: 13, king: 15 },
  70: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 16 },
  71: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 16 },
  72: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 16 },
  73: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 16 },
  74: { bubble: 22, sakura: 20, zap: 38, candy: 26, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 15, galaxy: 14, mushroom: 13, king: 14 },
  75: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 17 },
  76: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 17 },
  77: { bubble: 14, sakura: 13, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 14, king: 17 },
  78: { bubble: 22, sakura: 20, zap: 38, candy: 26, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 15, galaxy: 14, mushroom: 14, king: 14 },
  79: { bubble: 13, sakura: 12, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 16, mushroom: 15, king: 18 },
  80: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 16, galaxy: 17, mushroom: 15, king: 19 },
  81: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 19 },
  82: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 19 },
  83: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 19 },
  84: { bubble: 20, sakura: 18, zap: 38, candy: 25, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 16, galaxy: 15, mushroom: 14, king: 16 },
  85: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 20 },
  86: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 20 },
  87: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 20 },
  88: { bubble: 20, sakura: 18, zap: 38, candy: 25, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 16, galaxy: 15, mushroom: 15, king: 17 },
  89: { bubble: 12, sakura: 11, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 17, mushroom: 15, king: 21 },
  90: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 22 },
  91: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 22 },
  92: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 22 },
  93: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 23 },
  94: { bubble: 18, sakura: 17, zap: 37, candy: 24, moon: 23, lava: 22, tide: 17, leaf: 14, crystal: 16, galaxy: 16, mushroom: 15, king: 18 },
  95: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 24 },
  96: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 24 },
  97: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 25 },
  98: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 26 },
  99: { bubble: 11, sakura: 10, zap: 40, candy: 20, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 17, galaxy: 18, mushroom: 16, king: 27 },
  100: { bubble: 10, sakura: 9, zap: 38, candy: 19, moon: 22, lava: 24, tide: 18, leaf: 13, crystal: 18, galaxy: 19, mushroom: 17, king: 28 }
};
```

```ts
// client/src/game/GameEngine.ts
// Object spawn weights by level
this.levelObjectWeights = {
  1: { shell: 100 },
  2: { shell: 85 },
  3: { shell: 88 },
  4: { shell: 80 },
  5: { shell: 75, gold_doubloon: 20 },
  6: { shell: 65 },
  7: { shell: 80, gold_doubloon: 100 },
  8: { shell: 58, gold_doubloon: 22 },
  9: { shell: 55 },
  10: { shell: 75, gold_doubloon: 40 },
  11: { shell: 52, sunken_boat: 22 },
  12: { shell: 50, sunken_boat: 25 },
  13: { shell: 72, gold_doubloon: 35, sunken_boat: 25 },
  14: { shell: 45 },
  15: { shell: 45 },
  16: { shell: 45, gold_doubloon: 28 },
  17: { shell: 42, sunken_boat: 28 },
  18: { shell: 40, gold_doubloon: 28 },
  19: { shell: 38, gold_doubloon: 32 },
  20: { shell: 45, gold_doubloon: 45, sunken_boat: 35 },
  21: { shell: 50, gold_doubloon: 25 },
  22: { shell: 45, sunken_boat: 28 },
  23: { shell: 42, gold_doubloon: 30 },
  24: { shell: 70, gold_doubloon: 38, sunken_boat: 28 },
  25: { shell: 40, gold_doubloon: 30 },
  26: { shell: 38, sunken_boat: 30 },
  27: { shell: 38, gold_doubloon: 32 },
  28: { shell: 40, sunken_boat: 28 },
  29: { shell: 68, gold_doubloon: 40, sunken_boat: 30 },
  30: { shell: 45, gold_doubloon: 48, sunken_boat: 35 },
  31: { shell: 40, gold_doubloon: 28, sunken_boat: 25 },
  32: { shell: 38, gold_doubloon: 30 },
  33: { shell: 36, sunken_boat: 28 },
  34: { shell: 65, gold_doubloon: 42, sunken_boat: 32 },
  35: { shell: 38, gold_doubloon: 32 },
  36: { shell: 35, sunken_boat: 30 },
  37: { shell: 36, gold_doubloon: 33, sunken_boat: 28 },
  38: { shell: 35, gold_doubloon: 30 },
  39: { shell: 35, gold_doubloon: 32, sunken_boat: 28 },
  40: { shell: 45, gold_doubloon: 50, sunken_boat: 38 },
  41: { shell: 36, gold_doubloon: 30, sunken_boat: 26 },
  42: { shell: 34, sunken_boat: 30 },
  43: { shell: 34, gold_doubloon: 30 },
  44: { shell: 60, gold_doubloon: 45, sunken_boat: 35 },
  45: { shell: 34, gold_doubloon: 32 },
  46: { shell: 32, sunken_boat: 30 },
  47: { shell: 35, gold_doubloon: 33, sunken_boat: 28 },
  48: { shell: 32, gold_doubloon: 32 },
  49: { shell: 32, gold_doubloon: 34, sunken_boat: 28 },
  50: { shell: 45, gold_doubloon: 52, sunken_boat: 40 },
  51: { shell: 32, gold_doubloon: 33, sunken_boat: 28 },
  52: { shell: 30, sunken_boat: 30 },
  53: { shell: 58, gold_doubloon: 48, sunken_boat: 38 },
  54: { shell: 30, gold_doubloon: 32 },
  55: { shell: 30, sunken_boat: 28 },
  56: { shell: 30, gold_doubloon: 33 },
  57: { shell: 28, sunken_boat: 30 },
  58: { shell: 28, gold_doubloon: 34, sunken_boat: 28 },
  59: { shell: 28, gold_doubloon: 35, sunken_boat: 30 },
  60: { shell: 45, gold_doubloon: 55, sunken_boat: 42 },
  61: { shell: 30, gold_doubloon: 35, sunken_boat: 30 },
  62: { shell: 28, sunken_boat: 30 },
  63: { shell: 28, gold_doubloon: 34 },
  64: { shell: 58, gold_doubloon: 50, sunken_boat: 40 },
  65: { shell: 28, gold_doubloon: 33 },
  66: { shell: 28, sunken_boat: 30 },
  67: { shell: 27, gold_doubloon: 33, sunken_boat: 28 },
  68: { shell: 60, gold_doubloon: 52, sunken_boat: 42 },
  69: { shell: 27, sunken_boat: 30 },
  70: { shell: 45, gold_doubloon: 58, sunken_boat: 45 },
  71: { shell: 28, gold_doubloon: 35, sunken_boat: 30 },
  72: { shell: 26, sunken_boat: 30 },
  73: { shell: 26, gold_doubloon: 34 },
  74: { shell: 58, gold_doubloon: 52, sunken_boat: 42 },
  75: { shell: 26, gold_doubloon: 34, sunken_boat: 28 },
  76: { shell: 26, sunken_boat: 30 },
  77: { shell: 26, gold_doubloon: 33 },
  78: { shell: 58, gold_doubloon: 54, sunken_boat: 44 },
  79: { shell: 26, gold_doubloon: 34, sunken_boat: 28 },
  80: { shell: 50, gold_doubloon: 60, sunken_boat: 50 },
  81: { shell: 28, gold_doubloon: 36, sunken_boat: 30 },
  82: { shell: 26, sunken_boat: 30 },
  83: { shell: 26, gold_doubloon: 35 },
  84: { shell: 60, gold_doubloon: 55, sunken_boat: 45 },
  85: { shell: 26, gold_doubloon: 35 },
  86: { shell: 26, sunken_boat: 30 },
  87: { shell: 25, gold_doubloon: 34 },
  88: { shell: 58, gold_doubloon: 55, sunken_boat: 45 },
  89: { shell: 25, gold_doubloon: 34, sunken_boat: 28 },
  90: { shell: 52, gold_doubloon: 62, sunken_boat: 52 },
  91: { shell: 28, gold_doubloon: 36, sunken_boat: 30 },
  92: { shell: 26, sunken_boat: 30 },
  93: { shell: 25, gold_doubloon: 35 },
  94: { shell: 62, gold_doubloon: 58, sunken_boat: 48 },
  95: { shell: 25, gold_doubloon: 35, sunken_boat: 28 },
  96: { shell: 25, sunken_boat: 30 },
  97: { shell: 25, gold_doubloon: 36 },
  98: { shell: 25, gold_doubloon: 36, sunken_boat: 30 },
  99: { shell: 25, gold_doubloon: 38, sunken_boat: 32 },
  100: { shell: 55, gold_doubloon: 70, sunken_boat: 60 }
};
```

```ts
// client/src/game/GameEngine.ts
const LEVEL_HAZARD_WEIGHTS: Record<number, Partial<Record<FishClass, number>>> = {
  17: { shark_skeleton: 25 },
  18: { shark_skeleton: 20, whirlpool: 35 },
  19: { shark_skeleton: 30, whirlpool: 45 },
  20: { shark_skeleton: 35, whirlpool: 55 },
  25: { shark_skeleton: 22 },
  26: { shark_skeleton: 40 },
  27: { whirlpool: 65 },
  30: { shark_skeleton: 38, whirlpool: 60 },
  31: { shark_skeleton: 28, whirlpool: 38 },
  33: { shark_skeleton: 35, whirlpool: 42 },
  35: { shark_skeleton: 35, whirlpool: 45 },
  36: { shark_skeleton: 38, whirlpool: 48 },
  37: { shark_skeleton: 35, whirlpool: 42 },
  39: { shark_skeleton: 42, whirlpool: 55 },
  40: { shark_skeleton: 45, whirlpool: 65 },
  41: { shark_skeleton: 42, whirlpool: 55 },
  42: { shark_skeleton: 55 },
  43: { shark_skeleton: 45, whirlpool: 55 },
  45: { shark_skeleton: 45, whirlpool: 60 },
  46: { shark_skeleton: 50, whirlpool: 62 },
  47: { shark_skeleton: 42, whirlpool: 55 },
  48: { shark_skeleton: 48, whirlpool: 65 },
  49: { shark_skeleton: 52, whirlpool: 68 },
  50: { shark_skeleton: 55, whirlpool: 75 },
  51: { shark_skeleton: 50, whirlpool: 65 },
  52: { shark_skeleton: 52, whirlpool: 67 },
  54: { shark_skeleton: 52, whirlpool: 68 },
  55: { shark_skeleton: 48, whirlpool: 60 },
  56: { shark_skeleton: 50, whirlpool: 70 },
  57: { shark_skeleton: 54, whirlpool: 70 },
  58: { shark_skeleton: 55, whirlpool: 72 },
  59: { shark_skeleton: 57, whirlpool: 74 },
  60: { shark_skeleton: 60, whirlpool: 80 },
  61: { shark_skeleton: 55, whirlpool: 72 },
  62: { shark_skeleton: 55, whirlpool: 72 },
  63: { shark_skeleton: 55, whirlpool: 72 },
  65: { shark_skeleton: 58, whirlpool: 75 },
  66: { shark_skeleton: 58, whirlpool: 75 },
  67: { shark_skeleton: 60, whirlpool: 76 },
  69: { shark_skeleton: 60, whirlpool: 76 },
  70: { shark_skeleton: 65, whirlpool: 85 },
  71: { shark_skeleton: 60, whirlpool: 78 },
  72: { shark_skeleton: 62, whirlpool: 78 },
  73: { shark_skeleton: 62, whirlpool: 78 },
  75: { shark_skeleton: 63, whirlpool: 80 },
  76: { shark_skeleton: 63, whirlpool: 80 },
  77: { shark_skeleton: 80, whirlpool: 78 },
  78: { shark_skeleton: 30, whirlpool: 40 },
  79: { shark_skeleton: 65, whirlpool: 82 },
  80: { shark_skeleton: 68, whirlpool: 88 },
  81: { shark_skeleton: 65, whirlpool: 82 },
  82: { shark_skeleton: 65, whirlpool: 83 },
  85: { shark_skeleton: 65, whirlpool: 83 },
  87: { shark_skeleton: 67, whirlpool: 84 },
  88: { shark_skeleton: 35, whirlpool: 45 },
  89: { shark_skeleton: 70, whirlpool: 86 },
  90: { shark_skeleton: 72, whirlpool: 90 },
  91: { shark_skeleton: 70, whirlpool: 86 },
  93: { shark_skeleton: 72, whirlpool: 87 },
  95: { shark_skeleton: 73, whirlpool: 88 },
  97: { shark_skeleton: 75, whirlpool: 90 },
  98: { shark_skeleton: 76, whirlpool: 90 },
  99: { shark_skeleton: 77, whirlpool: 91 },
  100: { shark_skeleton: 80, whirlpool: 95 }
};
```

## 3. BALIK & NESNE DEGERLERI

### 3.1 Kaynak dosyalar

- `client/src/game/types.ts`
- `client/src/game/GameEngine.ts`
- `client/src/pages/Game.tsx`

### 3.2 Fish ve object tablosu (`OBJECT_MATRIX`)

| type | weightMultiplier | value | speedMultiplier | isObstacle |
|---|---:|---:|---:|---|
| bubble | 2 | 8 | 1.2 | false |
| sakura | 3 | 12 | 1.5 | false |
| zap | 4 | 22 | 3.5 | false |
| candy | 5 | 30 | 1.8 | false |
| moon | 8 | 55 | 0.8 | false |
| lava | 12 | 80 | 2.0 | false |
| crystal | 18 | 240 | 2.2 | false |
| leaf | 1 | 160 | 0.6 | false |
| tide | 9 | 110 | 3.8 | false |
| mushroom | 15 | 520 | 1.5 | false |
| king | 35 | 900 | 5.5 | false |
| galaxy | 7 | 380 | 4.5 | false |
| coral | 999 | 0 | 0 | true |
| sea_kelp | 999 | 0 | 0 | true |
| sea_kelp_horizontal | 999 | 0 | 0 | true |
| sea_rock | 999 | 0 | 0 | true |
| sea_rock_large | 999 | 0 | 0 | true |
| gold_doubloon | 10 | 25 | 0.8 | false |
| whirlpool | 0 | 0 | 0.8 | true |
| sunken_boat | 15 | 0 | 0 | true |
| shark_skeleton | 4 | -10 | 0.3 | false |
| env_bubbles | 0 | 0 | 1.5 | false |
| anchor | 10 | 200 | 0 | false |
| shell | 0 | 20 | 0 | false |

```ts
// client/src/game/types.ts
export const OBJECT_MATRIX: Record<FishClass, {
  names: string[];
  colors: string[];
  speedMultiplier: number;
  weightMultiplier: number;
  value: number;
  radius: number;
  aspectRatio: number;
  isObstacle?: boolean;
}> = {
  ...
};
```

### 3.3 Rarity tipi

`client/src/game/types.ts` icinde `rarity` veya benzeri bir alan bulunmuyor. Spawn agirliklari `client/src/game/GameEngine.ts` icindeki `levelSpawnWeights`, `levelObjectWeights`, `LEVEL_HAZARD_WEIGHTS` ile tanimli.

### 3.4 Agirlik / coin / deger formulleri

```ts
// client/src/game/GameEngine.ts
const boosterMultiplier = this.state.boosters?.value ? 1.2 : 1.0;
const finalValue = Math.round(item.value * boosterMultiplier);
```

```ts
// client/src/game/GameEngine.ts
if (fishClass === 'gold_doubloon') {
  const lv = this.state.level;
  if (lv <= 10) finalValue = 25;
  else if (lv <= 20) finalValue = 45;
  else if (lv <= 35) finalValue = 70;
  else if (lv <= 50) finalValue = 100;
  else if (lv <= 70) finalValue = 140;
  else if (lv <= 90) finalValue = 185;
  else finalValue = 240;
}
```

```ts
// client/src/game/GameEngine.ts
if (curse === 'heavy_waters' || curse === 'combo_1' || curse === 'combo_3') {
  finalWeight *= 1.5;
}

if (curse === 'economic_crisis' || curse === 'combo_2' || curse === 'combo_3') {
  finalValue *= 0.7;
}
```

### 3.5 Hook / kanca sistemi / tamir maliyeti

```ts
// client/src/pages/Game.tsx
const repairCost = Math.max(50, Math.round(currentFuelCost * 0.45));
const adReward = Math.max(50, Math.round(currentFuelCost * 0.25));
const adRewardTotal = score + adReward;
```

```ts
// client/src/game/GameEngine.ts
private updateHookAttempts(delta: number) {
  if (this.state.level === 1) return;
  const rod = this.getRodStats();
  const next = Math.max(0, Math.min(rod.maxAttempts, this.state.hookAttempts + delta));
  this.state.hookAttempts = next;

  if (next === 0 && !this.isArriving && !this.isSinking) {
    this.state.isPlaying = false;
    this.onGameOver(this.state.score, this.state.level, t('game.over.no_hooks', "Fishing rod unusable! All hooks are broken."), "rod_broken");
  }
}
```

```ts
// client/src/game/GameEngine.ts
const weightBonus = (this.state.upgrades.rodLevel - 1) * 0.2;
const weight = Math.max(1, weightMult - weightBonus);
let retractSpeed = (vBase / weight) * deltaTime;
```

## 4. MARKET / SHOP

### 4.1 Kaynak dosyalar

- `client/src/pages/Game.tsx`
- `client/src/pages/Garage.tsx`
- `client/src/game/vehicles.ts`
- `client/src/components/GoldDoubloonShopModal.tsx`
- `client/src/components/PassCardPurchaseModal.tsx`
- `client/src/components/BoosterPurchaseModal.tsx`

### 4.2 Benzin sistemi

```ts
// client/src/pages/Game.tsx
const effectiveCost = currentLevel === 1 ? score : fuelCost;
if (score < effectiveCost) {
  setShowFuelModal(true);
  return;
}

setScore(prev => prev - effectiveCost);
setUpgrades(prev => ({ ...prev, hasFuel: true }));
```

```ts
// client/src/pages/Game.tsx
<span className="text-[9px] opacity-80">{currentLevel === 1 ? t('common.free', 'FREE') : `🪙 ${fuelCost}`}</span>
```

`max kapasite` veya `tuketim orani` adiyla ayri bir fuel tank numeric sabiti bulunamadi. Koddaki aktif flag:

```ts
// client/src/game/types.ts
upgrades: {
  ...
  hasFuel: boolean;
  ...
}
```

### 4.3 Hook tamiri

```ts
// client/src/pages/Game.tsx
const repairCost = Math.max(50, Math.round(currentFuelCost * 0.45));

const repairHook = (amount: number) => {
  if (hookAttempts >= maxHookAttempts) return;
  if (score < repairCost) {
    setShowRepairModal(true);
    return;
  }

  const newAttempts = Math.min(maxHookAttempts, hookAttempts + amount);
  setScore(prev => prev - repairCost);
  setHookAttempts(newAttempts);
  ...
};
```

### 4.4 Garage tekne ve upgrade satin alim mantigi

```ts
// client/src/pages/Garage.tsx
const attemptPurchase = (cost: number, action: () => void, title: string) => {
  if (pCoins >= cost) {
    const newCoins = pCoins - cost;
    setPermanentCoins(newCoins);
    setPCoins(newCoins);
    action();
    return;
  }
  pendingPurchaseRef.current = action;
  setIapTitle(title);
  setShowIap(true);
};
```

```ts
// client/src/game/vehicles.ts
const UNLOCK_COSTS: Record<string, number> = {
  t1: 0,
  t2: 800,
  t3: 2000,
  t4: 4500,
  t5: 9000,
  t6: 16000,
  t7: 27000,
  t8: 43000,
  t9: 67000,
  t10: 105000,
};

const STORAGE_COSTS: Record<string, number[]> = {
  t1: [110, 275, 690, 1725, 4300],
  t2: [180, 450, 1125, 2800, 7000],
  t3: [320, 800, 2000, 5000, 12500],
  t4: [550, 1375, 3440, 8600, 21500],
  t5: [900, 2250, 5625, 14000, 35000],
  t6: [1500, 3750, 9375, 23400, 58500],
  t7: [2500, 6250, 15625, 39000, 97500],
  t8: [4100, 10250, 25625, 64000, 160000],
  t9: [6700, 16750, 41875, 104700, 261700],
  t10: [11000, 27500, 68750, 171875, 429700],
};

const ROD_COSTS: Record<string, number[]> = {
  t1: [140, 375, 1000, 2750, 7500],
  t2: [230, 615, 1650, 4500, 12250],
  t3: [380, 1000, 2750, 7500, 20500],
  t4: [620, 1650, 4500, 12250, 33500],
  t5: [1000, 2750, 7500, 20500, 56000],
  t6: [1650, 4500, 12250, 33500, 91500],
  t7: [2750, 7500, 20500, 56000, 153000],
  t8: [4500, 12250, 33500, 91500, 250000],
  t9: [7500, 20500, 56000, 153000, 418000],
  t10: [12250, 33500, 91500, 250000, 685000],
};
```

## 5. USD SATIN ALIMLAR (IAP)

### 5.1 Kaynak dosyalar

- `client/src/components/GoldDoubloonShopModal.tsx`
- `client/src/components/PassCardPurchaseModal.tsx`
- `client/src/components/BoosterPurchaseModal.tsx`
- `client/src/components/PremiumStoreModal.tsx`
- `client/src/pages/Home.tsx`

### 5.2 Gold Doubloon Shop modal paketleri

```ts
// client/src/components/GoldDoubloonShopModal.tsx
const DOUBLOON_PACKAGES: DoubloonPackage[] = [
  { id: 'castaway', name: "Castaway's Pouch", doubloons: 220, price: 0.99 },
  { id: 'sailor', name: "Sailor's Sack", doubloons: 1150, price: 4.99 },
  { id: 'captain', name: "Captain's Chest", doubloons: 2500, price: 9.99, badge: t('common.most_popular', 'MOST POPULAR'), highlight: 'popular' },
  { id: 'admiral', name: "Admiral's Hoard", doubloons: 5500, price: 19.99 },
  { id: 'poseidon', name: "Poseidon's Vault", doubloons: 15000, price: 49.99, badge: t('common.best_value', 'BEST VALUE'), highlight: 'best' },
  { id: 'legend', name: "Legend's Treasury", doubloons: 34000, price: 99.99 },
];
```

### 5.3 Pass Card modal paketleri

```ts
// client/src/components/PassCardPurchaseModal.tsx
const PASS_PACKAGES: PassCardPackage[] = [
  { id: 'sailor', name: "Sailor's Pass", amount: 1, price: '$0.99' },
  { id: 'voyager', name: "Voyager's Bundle", amount: 4, price: '$4.99', badge: t('common.most_popular', 'MOST POPULAR'), highlight: 'popular' },
  { id: 'captain', name: "Captain's Vault", amount: 9, price: '$9.99', badge: t('common.best_value', 'BEST VALUE'), highlight: 'best' },
];
```

### 5.4 Booster modal paketleri

```ts
// client/src/components/BoosterPurchaseModal.tsx
onClick={() => handleBuy({ type: 'all', amount: 10, cost: 7.99, currency: 'usd' })}
...
onClick={() => handleBuy({ type: 'all', amount: 3, cost: 2.99, currency: 'usd' })}
...
onClick={() => handleBuy({ type: 'single', amount: 3, cost: 0.99, currency: 'usd' })}
```

### 5.5 Premium Store tab degerleri

```ts
// client/src/components/PremiumStoreModal.tsx
const bundleCards = useMemo<BundleCardData[]>(
  () => [
    {
      id: "fishermans_start",
      title: "Fisherman's Start",
      subtitle: "300 GD, 1 Pass Card, and x2 of every Booster.",
      imageSrc: "/assets/store/sailors_starter_kit.png",
      priceLabel: "$2.99",
      detailLines: [
        "300 Gold Doubloons",
        "1 Pass Card",
        "2 of every Booster",
      ],
      ...
    },
    {
      id: "sailors_voyage_pack",
      title: "Sailor's Voyage Pack",
      subtitle: "1,000 GD, 3 Pass Cards, and x5 of every Booster.",
      ...
      priceLabel: "$9.99",
      ...
    },
    {
      id: "captains_fleet_chest",
      title: "Captain's Fleet Chest",
      subtitle: "2,500 GD, 6 Pass Cards, and x10 of every Booster.",
      ...
      priceLabel: "$19.99",
      ...
    },
    {
      id: "admirals_legend_bundle",
      title: "Admiral's Legend Bundle",
      subtitle: "7,000 GD, 15 Pass Cards, x20 all Boosters, and The Trawler.",
      ...
      priceLabel: "$49.99",
      ...
    },
  ],
  [t]
);
```

```ts
// client/src/components/PremiumStoreModal.tsx
<StandardOfferButton
  title="Castaway's Pouch"
  ...
  amountLabel="220"
  priceLabel="$0.99"
  ...
  onClick={() => setFeedback(onGoldPurchase(220, 0.99))}
/>
...
<StandardOfferButton title="Sailor's Sack" amountLabel="1,150" priceLabel="$4.99" ... />
<StandardOfferButton title="Captain's Chest" amountLabel="2,500" priceLabel="$9.99" ... />
<StandardOfferButton title="Admiral's Hoard" amountLabel="5,500" priceLabel="$19.99" ... />
<StandardOfferButton title="Poseidon's Vault" amountLabel="15,000" priceLabel="$49.99" ... />
<StandardOfferButton title="Legend's Treasury" amountLabel="34,000" priceLabel="$99.99" ... />
```

```ts
// client/src/components/PremiumStoreModal.tsx
<StandardOfferButton title="Sailor's Pass" amountLabel="x1" priceLabel="$0.99" ... />
<StandardOfferButton title="Voyager's Bundle" amountLabel="x4" priceLabel="$4.99" ... />
<StandardOfferButton title="Captain's Vault" amountLabel="x9" priceLabel="$9.99" ... />
```

```ts
// client/src/components/PremiumStoreModal.tsx
<button
  onClick={() => setShowAdFreeInfo(true)}
  ...
>
  ...
  <div style={{ color: "#fff7d1", fontSize: "18px", fontWeight: 900, lineHeight: 1 }}>
    $4.99
  </div>
</button>
```

### 5.6 Premium Store satin alim sonucunda verilen icerikler

```ts
// client/src/pages/Home.tsx
const handleGoldPurchase = (amount: number, price: number): PremiumStorePurchaseResult => {
  grantPermanentDoubloons(amount);
  ...
};

const handlePremiumPassCardPurchase = (amount: number, price: number): PremiumStorePurchaseResult => {
  addPassCards(amount);
  ...
};

const handleAdFreePurchase = (price: number): PremiumStorePurchaseResult => {
  setAdFreeOwned(true);
  ...
};
```

```ts
// client/src/pages/Home.tsx
const handleBundlePurchase = (bundleId: PremiumBundleId): PremiumStorePurchaseResult => {
  if (bundleId === "fishermans_start") {
    grantPermanentDoubloons(300);
    addPassCards(1);
    grantBoosters(2);
    ...
  }

  if (bundleId === "sailors_voyage_pack") {
    grantPermanentDoubloons(1000);
    addPassCards(3);
    grantBoosters(5);
    ...
  }

  if (bundleId === "captains_fleet_chest") {
    grantPermanentDoubloons(2500);
    addPassCards(6);
    grantBoosters(10);
    ...
  }

  const alreadyOwned = isVehicleOwned("t6");
  const doubloonReward = alreadyOwned ? 9000 : 7000;
  grantPermanentDoubloons(doubloonReward);
  addPassCards(15);
  grantBoosters(20);

  if (!alreadyOwned) {
    buyVehicle("t6");
    notifyEconomyChange();
  }
  ...
};
```

### 5.7 Reklam odulleri

```ts
// client/src/pages/Game.tsx
const adReward = Math.max(50, Math.round(currentFuelCost * 0.25));
const adRewardTotal = score + adReward;
```

## 6. KANCA & EKIPMAN SISTEMI

### 6.1 Kaynak dosyalar

- `client/src/game/vehicles.ts`
- `client/src/game/GameEngine.ts`
- `client/src/pages/Game.tsx`

### 6.2 Rod / upgrade verileri

```ts
// client/src/game/vehicles.ts
const ROD_BONUSES = [
  { swingBonus: 0.002, castBonus: 0.12, returnBonus: 0.10, depthBonus: 5,  attemptsBonus: 0, coralBonus: 10, kelpReduction: 0.15 },
  { swingBonus: 0.003, castBonus: 0.18, returnBonus: 0.16, depthBonus: 7,  attemptsBonus: 1, coralBonus: 15, kelpReduction: 0.20 },
  { swingBonus: 0.004, castBonus: 0.24, returnBonus: 0.22, depthBonus: 9,  attemptsBonus: 1, coralBonus: 20, kelpReduction: 0.25 },
  { swingBonus: 0.005, castBonus: 0.30, returnBonus: 0.28, depthBonus: 10, attemptsBonus: 1, coralBonus: 25, kelpReduction: 0.30 },
  { swingBonus: 0.006, castBonus: 0.36, returnBonus: 0.34, depthBonus: 11, attemptsBonus: 1, coralBonus: 30, kelpReduction: 0.35 },
];
```

```ts
// client/src/game/vehicles.ts
export function getEffectiveStats(vehicle: VehicleData, stoLevels: number[], rodLevels: number[]) {
  let storage = vehicle.base.storage;
  for (let i = 0; i < stoLevels.length; i++) {
    if (stoLevels[i]) {
      storage += vehicle.storageUpgrades[i].kgBonus;
    }
  }

  let swingSpeed    = vehicle.base.swingSpeed;
  let castSpeed     = vehicle.base.castSpeed;
  let returnSpeed   = vehicle.base.returnSpeed;
  let hookDepth     = vehicle.base.hookDepth;
  let castAttempts  = vehicle.base.castAttempts;
  let coralProt     = vehicle.base.coralProtection;
  let kelpDuration  = vehicle.base.kelpDuration;

  for (let i = 0; i < rodLevels.length; i++) {
    if (rodLevels[i]) {
      const u = vehicle.rodUpgrades[i];
      swingSpeed   += u.swingBonus;
      castSpeed    += u.castBonus;
      returnSpeed  += u.returnBonus;
      hookDepth    += u.depthBonus;
      castAttempts += u.attemptsBonus;
      coralProt    += u.coralBonus;
      kelpDuration -= u.kelpReduction;
    }
  }

  if (vehicle.id === 't4') returnSpeed *= 1.20;
  if (vehicle.id === 't5') swingSpeed  *= 1.10;

  return {
    storage,
    swingSpeed,
    castSpeed,
    returnSpeed,
    hookDepth: Math.min(100, hookDepth),
    castAttempts,
    coralProtection: Math.min(100, coralProt),
    kelpDuration: Math.max(0, kelpDuration),
  };
}
```

### 6.3 Tekne baz statlari ve fiyatlari

```ts
// client/src/game/vehicles.ts
export const VEHICLES: VehicleData[] = [
  {
    id: 't1',
    tier: 1,
    unlockCost: UNLOCK_COSTS.t1,
    minLevel: 1,
    base: { storage: 22, swingSpeed: 0.007, castSpeed: 0.40, returnSpeed: 0.35, hookDepth: 50, castAttempts: 1, coralProtection: 0, kelpDuration: 1.8 },
    storageUpgrades: makeStorageUpgrades('t1', [8, 13, 18, 24, 32], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t1', [undefined, 11, 21, 41, 61]),
    ...
  },
  {
    id: 't2',
    tier: 2,
    unlockCost: UNLOCK_COSTS.t2,
    minLevel: 1,
    base: { storage: 32, swingSpeed: 0.009, castSpeed: 0.50, returnSpeed: 0.45, hookDepth: 56, castAttempts: 1, coralProtection: 0, kelpDuration: 1.6, special: 'kelpDuration baseline -0.2s' },
    storageUpgrades: makeStorageUpgrades('t2', [10, 16, 22, 28, 36], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t2', [undefined, 11, 21, 41, 61]),
    ...
  },
  {
    id: 't3',
    tier: 3,
    unlockCost: UNLOCK_COSTS.t3,
    minLevel: 6,
    base: { storage: 45, swingSpeed: 0.011, castSpeed: 0.62, returnSpeed: 0.55, hookDepth: 63, castAttempts: 2, coralProtection: 15, kelpDuration: 1.4 },
    storageUpgrades: makeStorageUpgrades('t3', [13, 20, 27, 34, 43], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t3', [undefined, 11, 21, 41, 61]),
    ...
  },
  {
    id: 't4',
    tier: 4,
    unlockCost: UNLOCK_COSTS.t4,
    minLevel: 11,
    base: { storage: 62, swingSpeed: 0.014, castSpeed: 0.76, returnSpeed: 0.68, hookDepth: 70, castAttempts: 2, coralProtection: 20, kelpDuration: 1.2, special: 'returnSpeed +20% bonus on top of base' },
    storageUpgrades: makeStorageUpgrades('t4', [16, 24, 32, 42, 54], [undefined, 6, 16, 31, 51]),
    rodUpgrades: makeRodUpgrades('t4', [undefined, 11, 21, 41, 61]),
    ...
  },
  {
    id: 't5',
    tier: 5,
    unlockCost: UNLOCK_COSTS.t5,
    minLevel: 16,
    base: { storage: 78, swingSpeed: 0.017, castSpeed: 0.90, returnSpeed: 0.82, hookDepth: 76, castAttempts: 3, coralProtection: 25, kelpDuration: 1.0, special: 'swingSpeed +10% bonus' },
    ...
  },
  {
    id: 't6',
    tier: 6,
    unlockCost: UNLOCK_COSTS.t6,
    minLevel: 21,
    base: { storage: 96, swingSpeed: 0.019, castSpeed: 1.02, returnSpeed: 0.94, hookDepth: 82, castAttempts: 3, coralProtection: 35, kelpDuration: 0.85, special: 'skeleton cash penalty -25%' },
    ...
  },
  {
    id: 't7',
    tier: 7,
    unlockCost: UNLOCK_COSTS.t7,
    minLevel: 31,
    base: { storage: 118, swingSpeed: 0.021, castSpeed: 1.16, returnSpeed: 1.08, hookDepth: 87, castAttempts: 4, coralProtection: 45, kelpDuration: 0.70, special: 'King Fish visual weight display shows -5 kg (UI only)' },
    ...
  },
  {
    id: 't8',
    tier: 8,
    unlockCost: UNLOCK_COSTS.t8,
    minLevel: 41,
    base: { storage: 144, swingSpeed: 0.023, castSpeed: 1.30, returnSpeed: 1.22, hookDepth: 91, castAttempts: 4, coralProtection: 55, kelpDuration: 0.55, special: 'Radar booster duration ×2' },
    ...
  },
  {
    id: 't9',
    tier: 9,
    unlockCost: UNLOCK_COSTS.t9,
    minLevel: 61,
    base: { storage: 168, swingSpeed: 0.025, castSpeed: 1.44, returnSpeed: 1.36, hookDepth: 94, castAttempts: 5, coralProtection: 65, kelpDuration: 0.40, special: 'Sunken Boat curse scenario (5%) always gives positive outcome' },
    ...
  },
  {
    id: 't10',
    tier: 10,
    unlockCost: UNLOCK_COSTS.t10,
    minLevel: 81,
    base: { storage: 200, swingSpeed: 0.028, castSpeed: 1.60, returnSpeed: 1.52, hookDepth: 97, castAttempts: 5, coralProtection: 75, kelpDuration: 0.25, special: 'Golden Levels fish value multiplier ×2.5 instead of ×1.5' },
    ...
  },
];
```

### 6.4 Kanca turleri / ayri hook urunu

Incelenen dosyalarda standalone `hook type` urun listesi bulunmadi. Kanca ile ilgili sayisal sistem `castAttempts`, `rodUpgrades`, `repairCost` ve `hookDepth` alanlari uzerinden tanimli.

