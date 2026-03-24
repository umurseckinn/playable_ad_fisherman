# Oyun Ici Ekonomi Sistemi Raporu

Bu dokuman yalnizca repodaki mevcut kodun calisma kurallarina bakilarak hazirlandi. Tasarim niyeti degil, su an kodun fiilen uyguladigi ekonomi davranislari listelenmistir.

## Kaynak Kapsami

- `client/src/game/vehicles.ts`: tekne fiyatlari, storage/rod upgrade fiyatlari ve bonuslari
- `client/src/game/GameEngine.ts`: level bazli yakit maliyetleri, level ici ekonomi etkileri, run ici oduller
- `client/src/pages/Game.tsx`: market yakit/repair akislari, reklam odulleri, continue akislari
- `client/src/pages/Garage.tsx`: kalici coin ile tekne/upgrade satin alma akislari
- `client/src/components/BoosterPurchaseModal.tsx`: booster paket fiyat etiketleri
- `client/src/components/PassCardPurchaseModal.tsx`: Pass Card paket fiyat etiketleri
- `client/src/components/GoldDoubloonShopModal.tsx`: Gold Doubloon paket fiyat etiketleri
- `client/src/game/storage.ts`: kalici coin ve pass card tutulma kurallari

## Para Birimleri ve Ekonomi Varliklari

- `Run ici score / coin`: markette yakit ve repair icin harcanan para. `earnCoins()` ile artar.
- `Permanent coins / Gold Doubloons`: garage ve kalici satin alimlarda kullanilan para. `storage.ts` icinde `permanentCoins` olarak tutulur.
- `Pass Card`: yakit yetersizse yakiti bedelsiz doldurmak icin tuketilen kart.
- `Boosters`: harpoon, net, TNT, anchor stoklari.

### Kalici coin transfer kurali

- `addSessionEarning(amount)` su anda kazancın %100'unu permanent coin'e aktarir.
- Bu nedenle normal run kazanci ile garage ekonomisi dogrudan baglidir.

## Tekne Fiyatlari ve Upgrade Tablolari

| Tekne | ID | Min Level | Unlock Cost | Base Storage | Base Attempts | Special |
| --- | --- | --- | --- | --- | --- | --- |
| The Dinghy | t1 | 1 | 0 | 22 kg | 1 | - |
| The Painted Skiff | t2 | 1 | 450 | 32 kg | 1 | kelpDuration baseline -0.2s |
| The Fiberglass | t3 | 6 | 1,200 | 45 kg | 2 | - |
| The Motor Cruiser | t4 | 11 | 2,800 | 62 kg | 2 | returnSpeed +20% bonus on top of base |
| The Speedster | t5 | 16 | 4,500 | 78 kg | 3 | swingSpeed +10% bonus |
| The Trawler | t6 | 21 | 3,000 | 96 kg | 3 | skeleton cash penalty -25% |
| The Captain's Vessel | t7 | 31 | 4,667 | 118 kg | 4 | King Fish visual weight display shows -5 kg (UI only) |
| The Research Vessel | t8 | 41 | 7,000 | 144 kg | 4 | Radar booster duration ×2 |
| The Corsair | t9 | 61 | 10,834 | 168 kg | 5 | Sunken Boat curse scenario (5%) always gives positive outcome |
| The Legend | t10 | 81 | 17,500 | 200 kg | 5 | Golden Levels fish value multiplier ×2.5 instead of ×1.5 |

### The Dinghy (t1)

- Unlock cost: 0 permanent coin
- Min level: 1
- Base stats: storage 22 kg, swing 0.007, cast 0.4, return 0.35, depth 50%, attempts 1, coral protection 0%, kelp duration 1.8s

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +8 kg | 44 | - |
| 2 | +13 kg | 95 | 6 |
| 3 | +18 kg | 163 | 16 |
| 4 | +24 kg | 260 | 31 |
| 5 | +32 kg | 387 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 55 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 113 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 184 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 297 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 446 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Painted Skiff (t2)

- Unlock cost: 450 permanent coin
- Min level: 1
- Base stats: storage 32 kg, swing 0.009, cast 0.5, return 0.45, depth 56%, attempts 1, coral protection 0%, kelp duration 1.6s
- Special: kelpDuration baseline -0.2s

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +10 kg | 74 | - |
| 2 | +16 kg | 159 | 6 |
| 3 | +22 kg | 274 | 16 |
| 4 | +28 kg | 436 | 31 |
| 5 | +36 kg | 650 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 94 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 192 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 314 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 506 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 758 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Fiberglass (t3)

- Unlock cost: 1,200 permanent coin
- Min level: 6
- Base stats: storage 45 kg, swing 0.011, cast 0.62, return 0.55, depth 63%, attempts 2, coral protection 15%, kelp duration 1.4s

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +13 kg | 123 | - |
| 2 | +20 kg | 264 | 6 |
| 3 | +27 kg | 454 | 16 |
| 4 | +34 kg | 724 | 31 |
| 5 | +43 kg | 1,080 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 150 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 308 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 503 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 810 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 1,215 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Motor Cruiser (t4)

- Unlock cost: 2,800 permanent coin
- Min level: 11
- Base stats: storage 62 kg, swing 0.014, cast 0.76, return 0.68, depth 70%, attempts 2, coral protection 20%, kelp duration 1.2s
- Special: returnSpeed +20% bonus on top of base

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +16 kg | 209 | - |
| 2 | +24 kg | 450 | 6 |
| 3 | +32 kg | 775 | 16 |
| 4 | +42 kg | 1,236 | 31 |
| 5 | +54 kg | 1,843 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 254 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 521 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 852 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 1,373 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 2,060 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Speedster (t5)

- Unlock cost: 4,500 permanent coin
- Min level: 16
- Base stats: storage 78 kg, swing 0.017, cast 0.9, return 0.82, depth 76%, attempts 3, coral protection 25%, kelp duration 1s
- Special: swingSpeed +10% bonus

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +18 kg | 326 | - |
| 2 | +28 kg | 700 | 6 |
| 3 | +38 kg | 1,205 | 16 |
| 4 | +50 kg | 1,921 | 31 |
| 5 | +64 kg | 2,865 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 391 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 801 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 1,309 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 2,110 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 3,165 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Trawler (t6)

- Unlock cost: 3,000 permanent coin
- Min level: 21
- Base stats: storage 96 kg, swing 0.019, cast 1.02, return 0.94, depth 82%, attempts 3, coral protection 35%, kelp duration 0.85s
- Special: skeleton cash penalty -25%

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +22 kg | 493 | - |
| 2 | +34 kg | 1,060 | 6 |
| 3 | +46 kg | 1,823 | 16 |
| 4 | +60 kg | 2,908 | 31 |
| 5 | +78 kg | 4,337 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 581 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 1,191 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 1,946 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 3,136 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 4,704 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Captain's Vessel (t7)

- Unlock cost: 4,667 permanent coin
- Min level: 31
- Base stats: storage 118 kg, swing 0.021, cast 1.16, return 1.08, depth 87%, attempts 4, coral protection 45%, kelp duration 0.7s
- Special: King Fish visual weight display shows -5 kg (UI only)

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +26 kg | 719 | - |
| 2 | +40 kg | 1,546 | 6 |
| 3 | +54 kg | 2,660 | 16 |
| 4 | +70 kg | 4,242 | 31 |
| 5 | +92 kg | 6,327 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 832 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 1,707 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 2,789 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 4,495 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 6,743 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Research Vessel (t8)

- Unlock cost: 7,000 permanent coin
- Min level: 41
- Base stats: storage 144 kg, swing 0.023, cast 1.3, return 1.22, depth 91%, attempts 4, coral protection 55%, kelp duration 0.55s
- Special: Radar booster duration ×2

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +30 kg | 1,012 | - |
| 2 | +48 kg | 2,176 | 6 |
| 3 | +64 kg | 3,744 | 16 |
| 4 | +84 kg | 5,971 | 31 |
| 5 | +110 kg | 8,906 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1,174 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 2,407 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 3,933 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 6,339 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 9,509 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Corsair (t9)

- Unlock cost: 10,834 permanent coin
- Min level: 61
- Base stats: storage 168 kg, swing 0.025, cast 1.44, return 1.36, depth 94%, attempts 5, coral protection 65%, kelp duration 0.4s
- Special: Sunken Boat curse scenario (5%) always gives positive outcome

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +34 kg | 1,401 | - |
| 2 | +54 kg | 3,013 | 6 |
| 3 | +72 kg | 5,185 | 16 |
| 4 | +94 kg | 8,268 | 31 |
| 5 | +122 kg | 12,332 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1,617 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 3,315 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 5,417 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 8,732 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 13,098 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

### The Legend (t10)

- Unlock cost: 17,500 permanent coin
- Min level: 81
- Base stats: storage 200 kg, swing 0.028, cast 1.6, return 1.52, depth 97%, attempts 5, coral protection 75%, kelp duration 0.25s
- Special: Golden Levels fish value multiplier ×2.5 instead of ×1.5

#### Storage Upgrades

| Lv | KG Bonus | Cost | Req Level |
| --- | --- | --- | --- |
| 1 | +38 kg | 1,945 | - |
| 2 | +60 kg | 4,181 | 6 |
| 3 | +80 kg | 7,196 | 16 |
| 4 | +104 kg | 11,474 | 31 |
| 5 | +136 kg | 17,114 | 51 |

#### Rod Upgrades

| Lv | Cost | Req Level | Swing+ | Cast+ | Return+ | Depth+ | Attempts+ | Coral+ | Kelp- |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2,242 | - | 0.002 | 0.12 | 0.1 | 5% | 0 | 10% | 0.15s |
| 2 | 4,597 | 11 | 0.003 | 0.18 | 0.16 | 7% | 1 | 15% | 0.2s |
| 3 | 7,512 | 21 | 0.004 | 0.24 | 0.22 | 9% | 1 | 20% | 0.25s |
| 4 | 12,108 | 41 | 0.005 | 0.3 | 0.28 | 10% | 1 | 25% | 0.3s |
| 5 | 18,162 | 61 | 0.006 | 0.36 | 0.34 | 11% | 1 | 30% | 0.35s |

## Market: Level Bazli Yakit ve Repair Maliyetleri

- Yakit fiyatlari `GameEngine.ts` icindeki `LEVEL_CONFIG[level].fuelCost` degerlerinden gelir.
- Repair cost artik bagimsiz bir sawtooth fonksiyonuyla hesaplanmiyor.
- Guncel formuller:
  - `repairCost = Math.max(50, Math.round(currentFuelCost * 0.45))`
  - `adReward = Math.max(50, Math.round(currentFuelCost * 0.25))`
- UI tarafinda reklam butonu artik `+50` gibi artis gostermiyor; reklam sonrasi oyuncunun ulasacagi toplam run coin degerini gosteriyor.
- Level 1 marketinde fuel butonu UI'da `FREE` yazsa da, `buyFuel()` icinde `effectiveCost = currentLevel === 1 ? score : fuelCost` oldugu icin tutorial markette yakit almak mevcut run score'unun tamamini sifirlar. Score zaten 0 ise fiilen bedavadir.

### Ornek market maliyetleri

| Level | Fuel Cost | Repair Cost | Ad Reward |
| --- | --- | --- | --- |
| 1 | 25 | 50 | 50 |
| 10 | 58 | 50 | 50 |
| 25 | 214 | 96 | 54 |
| 50 | 488 | 220 | 122 |
| 75 | 815 | 367 | 204 |
| 100 | 1250 | 563 | 313 |

Not: Bu tablo, `LEVEL_CONFIG` taban degerlerini gosterir. Koddaki tum level listesi `GameEngine.ts` icinde bulunur ve level ilerledikce genel trend yukariya dogrudur.

## Premium Store ve Satin Alma Paketleri

Ana ekrandan acilan yeni `PremiumStoreModal` su anda 4 sekmelidir: `Bundles`, `Gold`, `Pass Cards`, `Boosters`.

### Bundle Paketleri

| Paket | USD | Icerik | Ozel Mantik |
| --- | --- | --- | --- |
| Sailor's Starter Kit | $4.99 | 15,000 Gold Doubloon + 5 Pass Card + her booster'dan 10 | Direkt profile eklenir |
| Captain's Voyage Pack | $14.99 | 50,000 Gold Doubloon + 20 Pass Card + her booster'dan 30 | Direkt profile eklenir |
| Admiral's Fleet Chest | $49.99 | 150,000 Gold Doubloon + 50 Pass Card + her booster'dan 50 + `The Corsair (t9)` unlock | `t9` zaten aciksa 150,000 yerine toplam 200,000 Gold Doubloon verilir |

### Gold Paketleri

| Paket | USD | Miktar | Not |
| --- | --- | --- | --- |
| Fisherman's Doubloon Pouch | $0.99 | 3,000 | Premium store gold sekmesi |
| Expert's Doubloon Sack | $4.99 | 18,000 | Premium store gold sekmesi |
| Captain's Doubloon Chest | $9.99 | 45,000 | MOST POPULAR |
| Poseidon's Doubloon Hoard | $29.99 | 150,000 | BEST VALUE |

### Pass Card Paketleri

| Paket | USD | Miktar | Not |
| --- | --- | --- | --- |
| Basic Pass Pouch | $0.99 | 1 | Premium store ve klasik pass popup ayni fiyatlandirmayi kullanir |
| Popular Pass Sack | $3.99 | 5 | MOST POPULAR |
| Captain's Pass Chest | $8.99 | 15 | BEST VALUE |

### Booster Satin Alma Paketleri

#### Klasik `BoosterPurchaseModal`

| Paket | Fiyat | Icerik | Para Birimi |
| --- | --- | --- | --- |
| Mega Pack | $7.99 | Her booster'dan 10 | USD |
| Epic Pack | $2.99 | Her booster'dan 3 | USD |
| Single Booster Triple | $0.99 | Secilen booster'dan 3 | USD |
| Single Booster | 500 | Secilen booster'dan 1 | Gold Doubloon |

#### Premium Store / Boosters Sekmesi

- Store icinde booster ikonuna tiklaninca mevcut `BoosterPurchaseModal` acilir.
- Yani store icindeki booster ekonomi mantigi, yukaridaki klasik booster modal ile birebir aynidir.

### Ad-Free Urunu

| Urun | USD | Ekonomi Etkisi |
| --- | --- | --- |
| Ad-Free Harbor Pass | $4.99 | Her yeni run icin premium rescue haklari verir |

Ad-Free satin alindiginda:

- Her run icin `1 full run refresh` hakki verilir.
- Her run icin `1 scenario refresh` hakki verilir.
- Her run icin `rod broken` icin 3 kez reklamsiz continue hakki verilir.
- Her run icin `storage full` icin 3 kez reklamsiz continue hakki verilir.
- Bunlar bittiginde normal reklamli continue popup'lari geri gelir.

## Gold / Pass / Booster / Bundle Satin Alma Davranisi

- Projede gercek odeme entegrasyonu yoktur.
- Ancak son duzenlemelerden sonra USD etiketli Premium Store, Pass Card, Gold ve Bundle satin alimlari artik "satin alinmis kabul edilip" gercek odul veriyor.
- Yani bunlar artik sadece UI etiketi degil; secilince ilgili kaynak profile ekleniyor.
- Gold Doubloon ile alinan tekli booster secenegi de artik gercekten kalici Gold Doubloon bakiyesinden dusuyor.

## Klasik Shop Modallari

### Pass Card modal

- 1 / 5 / 15 adet paketleri dogrudan profile ekler.
- Yakit yetersizligi akisinda marketten cikmadan continue secenegi olarak kullanilabilir.

### GoldDoubloonShopModal

Bu modal iki farkli baglamda kullanilir:

| Baglam | Satin Alinan Kaynak Nereye Gider? |
| --- | --- |
| Garage / kalici ekonomi | Permanent Gold Doubloon bakiyesine |
| Oyun ici yakit / tamir ihtiyaci | Mevcut run score'una yani run coin'e |

Bu ayrim kodda `isFuelShop` parametresiyle yapilir.

## Reklam Izleme ve Ucretsiz Oduller

| Kaynak | Guncel Kod Davranisi |
| --- | --- |
| Insufficient fuel ad | `Math.max(50, round(fuelCost * 0.25))` kadar run coin kazandirir |
| Insufficient repair ad | `Math.max(50, round(fuelCost * 0.25))` kadar run coin kazandirir |
| Fuel / repair ad button UI | Artis degil, reklam sonrasi ulasilacak toplam coin'i gosterir |
| Rod broken continue ad | +1 hook verir ve run devam eder |
| Storage full continue ad | Son cekilen inventory item'ini cikarir; storage agirligi duser ve run devam eder |
| Ad-Free rod rescue | Reklamsiz ama ayni ekonomik sonuc: +1 hook |
| Ad-Free storage rescue | Reklamsiz ama ayni ekonomik sonuc: son agirlikli item silinir |
| Level 2 welcome gift | Her booster turunden +2 |
| Tutorial pass gift | +1 Pass Card |

## Kalici Satin Alma Akislari: Garage Davranisi

- Tekne unlock, storage upgrade ve rod upgrade satin alimlari garage'da gercekten permanent Gold Doubloon dusurur.
- Bakiye yeterliyse satin alma hemen kaydedilir.
- Bakiye yetmezse klasik doubloon shop acilip oradan satin alinan kaynagin kalici bakiyeye eklenmesiyle akis devam eder.

## Run Ici Ekonomiyi Etkileyen Ozel Catch Sonuclari

| Kaynak | Ekonomi Etkisi |
| --- | --- |
| Shell | Direkt +20 run coin; %25 sansla bubble veya sakura item verir |
| Gold Doubloon object | Yuksek coin degeri verir ama agirlik da ekler |
| Sunken Boat | Olay tabanli coin veya item sonucu uretebilir; negatif sonuc da mumkundur |
| Leaf fish | Inventory value multiplier x1.1, en fazla 3 stack |
| King fish | Inventory value multiplier x1.2 |
| Candy fish | Tum inventory item agirliklarindan kalici -1 kg, en fazla 3 stack |
| Galaxy fish | %30 sansla +100 coin, %30 sansla mevcut fuel cost'u %10 azaltir |
| Mushroom fish | Rastgele bir inventory item degerini x2 yapar |
| Tide fish | %20 sansla tide harici rastgele bir inventory item dusurur |
| env_bubbles | 5 sn hook speed boost + toplam mevcut inventory agirligindan en fazla 2 kg dusurur |

## Para Birimi Standardizasyonu

Son duzenlemelerden sonra:

- Run ici ekonomi:
  - Market
  - level complete
  - game over score
  - fish / object bilgi kartlarindaki coin etkileri
  run coin / `🪙` mantigi ile gosterilir.
- Oyun disi / kalici ekonomi:
  - Garage
  - Premium Store
  - Bundle / Gold / kalici booster alimlari
  Gold Doubloon mantigi ile gosterilir.

Bu ayrim kodda artik daha net uygulanmistir; onceki "balik value'su bazen doubloon diye yaziyor" tutarsizliklari temizlenmistir.

## Ek Gozlemler ve Koddan Cikan Operasyonel Sonuclar

- Normal gameplay kazanci permanent coin'e %100 aktarilmaya devam eder; economy loop hala cömerttir.
- USD satin alimlari entegrasyon yokluguna ragmen odulu gercekten verir; bu, test / balancing acisindan fiili olarak "free purchase" mantigidir.
- Ad-Free ekonomiyi sadece UI degil, run survival haklari uzerinden de etkileyen kalici bir premium urune donusmustur.
- Fuel ve repair scaling onceki haline gore cok daha serttir; yuksek level'da ekonomik risk anlamli sekilde artmistir.

## Ozet

- Tekne ve upgrade ekonomisi garage tarafinda gercek permanent Gold Doubloon bakiyesiyle calisir.
- Market ekonomisinde fuel ve repair artik yakita endeksli, reklam odulu da level maliyetine gore dinamik.
- Premium Store artik calisan bir ekonomi katmanidir: bundle, gold, pass, booster ve ad-free odulleri gercekten hesaba eklenir.
- Run ici coin ve kalici Gold Doubloon gosterimleri buyuk oranda ayristirilmis ve standardize edilmistir.
