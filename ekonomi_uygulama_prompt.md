# EKONOMİ YENİDEN DENGE — UYGULAMA TALİMATLARI

## TEMEL ANKER

Mevcut oyundaki booster fiyatları baz alınarak tüm ekonomi yeniden kuruldu.

```
Epik Paket: $2.99 = her tipten 3 booster → 1 booster ≈ $1.00
Mega Paket: $7.99 = her tipten 10 booster → 1 booster ≈ $0.80 (toplu indirim)
3x tek tip: $0.99 → 1 booster ≈ $0.33 (tek tip, acil alım)
```

Anker olarak **Epik Paket** kullanıldı: **1 booster (çok tipli) = $1.00**

GD değeri buradan türetildi:
```
t2 tekne = ~3-4 booster değerinde olmalı → ~$3.00-4.00
800 GD = $3.50 (hedef orta nokta)
1 GD = $0.004375 → $1 = ~228 GD
Yuvarla: $1 = 220 GD
```

Yani: **$0.99 = 220 GD**, **1 GD ≈ $0.0045**

---

## BÖLÜM 1 — KALDIRILACAK ÖZELLİK

**Gold Doubloon ile booster satın alma seçeneğini tamamen kaldır.**

- `BoosterPurchaseModal.tsx` içindeki "1x [booster tipi] — 500 GD" kartını/butonunu sil
- Bu seçeneği tetikleyen tüm kod yollarını temizle
- Modal artık yalnızca USD paketlerini gösterecek (Mega Paket, Epik Paket, 3x tekli)
- GD bakiyesinden booster düşen `purchaseBoosterWithGold()` veya benzeri fonksiyonu kaldır

---

## BÖLÜM 2 — RUN → PERMANENT GD AKTARIM ORANI

`storage.ts` veya `addSessionEarning()` fonksiyonunda:

**Mevcut:** `permanentCoins += amount` (%100 aktarım)

**Yeni:** `permanentCoins += Math.round(amount * 0.30)`

Sabit oran: **%30**. Level bazlı veya kademeli hesaplama yapma.

---

## BÖLÜM 3 — GOLD DOUBLOON PAKETLERİ

`GoldDoubloonShopModal.tsx` içindeki paket listesini aşağıdakiyle **tamamen** değiştir.
Baz oran: **$0.99 = 220 GD**. Büyük paketlerde kademeli bonus ekleniyor.

| Paket Adı | USD | GD | GD/dolar | Etiket |
|---|---|---|---|---|
| Castaway's Pouch | $0.99 | 220 | 222 | — |
| Sailor's Sack | $4.99 | 1,150 | 230 | — |
| Captain's Chest | $9.99 | 2,500 | 250 | MOST POPULAR |
| Admiral's Hoard | $19.99 | 5,500 | 275 | — |
| Poseidon's Vault | $49.99 | 15,000 | 300 | BEST VALUE |
| Legend's Treasury | $99.99 | 34,000 | 340 | — |

---

## BÖLÜM 4 — PASS CARD PAKETLERİ

1 Pass Card ≈ 1.5 booster değeri → ~$1.50

`PassCardPurchaseModal.tsx` paket listesini değiştir:

| Paket Adı | USD | Miktar | Birim Başına | Etiket |
|---|---|---|---|---|
| Sailor's Pass | $0.99 | 1 | $0.99 | — |
| Voyager's Bundle | $4.99 | 4 | $1.25 | MOST POPULAR |
| Captain's Vault | $9.99 | 9 | $1.11 | BEST VALUE |

---

## BÖLÜM 5 — BOOSTER PAKETLERİ

`BoosterPurchaseModal.tsx` USD paket listesini güncelle.
Mevcut fiyatlar ve yapı korunuyor, yalnızca miktar ve fiyat güncelleniyor.

| Paket Adı | USD | Miktar | Açıklama | Etiket |
|---|---|---|---|---|
| Single Booster Triple | $0.99 | 3 | Seçilen tipten 3 adet | — |
| Epik Paket | $2.99 | Her tipten 3 | 4 tip × 3 = 12 toplam | — |
| Mega Paket | $7.99 | Her tipten 10 | 4 tip × 10 = 40 toplam | BEST VALUE |

> Mevcut fiyatlar ($2.99 Epik, $7.99 Mega) korunuyor — bunlar zaten sektör standardında.
> GD ile booster alımı kaldırılıyor (Bölüm 1).

---

## BÖLÜM 6 — BUNDLE PAKETLERİ

Değer hesaplama:
- 1 GD = $0.0045
- 1 Pass Card = $1.11 (Captain's Vault birim fiyatı)
- 1 booster (tek tip) = $1.00 (Epik Paket birim fiyatı)
- Bundle fiyatı = algılanan değerin %50-55'i

| Bundle Adı | USD | GD | Pass | Booster | Algılanan Değer | İndirim |
|---|---|---|---|---|---|---|
| Fisherman's Start | $2.99 | 300 GD | 1 Pass | Her tipten 2 | $1.35+$1.11+$8.00 = $10.46 | %71 |
| Sailor's Voyage Pack | $9.99 | 1,000 GD | 3 Pass | Her tipten 5 | $4.50+$3.33+$20.00 = $27.83 | %64 |
| Captain's Fleet Chest | $19.99 | 2,500 GD | 6 Pass | Her tipten 10 | $11.25+$6.66+$40.00 = $57.91 | %65 |
| Admiral's Legend Bundle | $49.99 | 7,000 GD | 15 Pass | Her tipten 20 + t6 unlock | $31.50+$16.65+$80.00+$81.00 = $209.15 | %76 |

> Admiral bundle'da t6 unlock var. t6 zaten açıksa 2,000 GD ekstra ver.
> t9 bundle'a koymuyoruz — o kadar yüksek değerli unlock LTV'yi mahveder.

Bundle içerikleri profil'e direkt ekleniyor (mevcut davranış korunuyor).

---

## BÖLÜM 7 — TEKNE UNLOCK FİYATLARI

`vehicles.ts` içinde her teknenin `unlockCost` değerini güncelle.
`minLevel` değerleri değişmiyor.

| Tekne ID | Tekne Adı | Yeni unlockCost (GD) | Yaklaşık USD |
|---|---|---|---|
| t1 | The Dinghy | 0 | Ücretsiz |
| t2 | The Painted Skiff | 800 | ~$3.60 |
| t3 | The Fiberglass | 2,000 | ~$9.00 |
| t4 | The Motor Cruiser | 4,500 | ~$20.25 |
| t5 | The Speedster | 9,000 | ~$40.50 |
| t6 | The Trawler | 16,000 | ~$72 |
| t7 | The Captain's Vessel | 27,000 | ~$121.50 |
| t8 | The Research Vessel | 43,000 | ~$193.50 |
| t9 | The Corsair | 67,000 | ~$301.50 |
| t10 | The Legend | 105,000 | ~$472.50 |

---

## BÖLÜM 8 — STORAGE UPGRADE FİYATLARI

`vehicles.ts` içinde `storageUpgrades` array'lerini güncelle.
Yalnızca `cost` değerleri değişiyor, `kgBonus` ve `reqLevel` korunuyor.

**t1 — The Dinghy**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 110 |
| 2 | 275 |
| 3 | 690 |
| 4 | 1,725 |
| 5 | 4,300 |

**t2 — The Painted Skiff**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 180 |
| 2 | 450 |
| 3 | 1,125 |
| 4 | 2,800 |
| 5 | 7,000 |

**t3 — The Fiberglass**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 320 |
| 2 | 800 |
| 3 | 2,000 |
| 4 | 5,000 |
| 5 | 12,500 |

**t4 — The Motor Cruiser**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 550 |
| 2 | 1,375 |
| 3 | 3,440 |
| 4 | 8,600 |
| 5 | 21,500 |

**t5 — The Speedster**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 900 |
| 2 | 2,250 |
| 3 | 5,625 |
| 4 | 14,000 |
| 5 | 35,000 |

**t6 — The Trawler**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 1,500 |
| 2 | 3,750 |
| 3 | 9,375 |
| 4 | 23,400 |
| 5 | 58,500 |

**t7 — The Captain's Vessel**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 2,500 |
| 2 | 6,250 |
| 3 | 15,625 |
| 4 | 39,000 |
| 5 | 97,500 |

**t8 — The Research Vessel**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 4,100 |
| 2 | 10,250 |
| 3 | 25,625 |
| 4 | 64,000 |
| 5 | 160,000 |

**t9 — The Corsair**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 6,700 |
| 2 | 16,750 |
| 3 | 41,875 |
| 4 | 104,700 |
| 5 | 261,700 |

**t10 — The Legend**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 11,000 |
| 2 | 27,500 |
| 3 | 68,750 |
| 4 | 171,875 |
| 5 | 429,700 |

---

## BÖLÜM 9 — ROD UPGRADE FİYATLARI

`vehicles.ts` içinde `rodUpgrades` array'lerini güncelle.
Yalnızca `cost` değerleri değişiyor. Tüm stat bonusları (`swing`, `cast`, `return`, `depth`, `attempts`, `coral`, `kelp`) ve `reqLevel` korunuyor.

**t1 — The Dinghy**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 140 |
| 2 | 375 |
| 3 | 1,000 |
| 4 | 2,750 |
| 5 | 7,500 |

**t2 — The Painted Skiff**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 230 |
| 2 | 615 |
| 3 | 1,650 |
| 4 | 4,500 |
| 5 | 12,250 |

**t3 — The Fiberglass**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 385 |
| 2 | 1,025 |
| 3 | 2,750 |
| 4 | 7,500 |
| 5 | 20,500 |

**t4 — The Motor Cruiser**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 640 |
| 2 | 1,700 |
| 3 | 4,600 |
| 4 | 12,500 |
| 5 | 34,000 |

**t5 — The Speedster**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 1,075 |
| 2 | 2,875 |
| 3 | 7,700 |
| 4 | 21,000 |
| 5 | 57,000 |

**t6 — The Trawler**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 1,800 |
| 2 | 4,800 |
| 3 | 12,900 |
| 4 | 35,000 |
| 5 | 95,000 |

**t7 — The Captain's Vessel**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 3,000 |
| 2 | 8,000 |
| 3 | 21,500 |
| 4 | 58,000 |
| 5 | 157,000 |

**t8 — The Research Vessel**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 5,000 |
| 2 | 13,400 |
| 3 | 36,000 |
| 4 | 97,000 |
| 5 | 262,000 |

**t9 — The Corsair**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 8,200 |
| 2 | 22,000 |
| 3 | 59,000 |
| 4 | 159,000 |
| 5 | 430,000 |

**t10 — The Legend**
| Lv | Yeni cost (GD) |
|---|---|
| 1 | 13,500 |
| 2 | 36,000 |
| 3 | 97,000 |
| 4 | 261,000 |
| 5 | 704,000 |

---

## BÖLÜM 10 — AD-FREE HARBOR PASS — ABONELIK MODELİ

Mevcut tek seferlik $4.99 satın alımı **kaldırılıyor**. Yerine iki katmanlı abonelik sistemi geliyor.

### Abonelik seçenekleri

| Plan | Fiyat | Faturalandırma | Etiket |
|---|---|---|---|
| Weekly Harbor Pass | $1.99 | Haftalık | — |
| Monthly Harbor Pass | $4.99 | Aylık | BEST VALUE |

### Her iki plan için haklar (aynı)

Her yeni run başında sıfırlanan haklar:
- 1× full run refresh hakkı
- 1× scenario refresh hakkı
- 3× rod broken → reklamsız continue
- 3× storage full → reklamsız continue

Ek olarak:
- Haftalık plan: Günlük 150 GD (her gün login'de verilir)
- Aylık plan: Günlük 300 GD (her gün login'de verilir)

### Uygulama notları

- `storage.ts` içinde abonelik durumunu tutan `hasActiveSubscription(): boolean` fonksiyonu mevcut `isAdFree` mantığının yerini alacak
- Abonelik aktifken kurtarma hakları run başında `resetRescueRights()` ile sıfırlanıyor (mevcut davranış korunuyor)
- Günlük GD `claimDailyGD()` ile verilecek — aynı günde ikinci kez talep edilemiyor
- Abonelik süresi dolduğunda haklar o run sonunda kesiliyor, run ortasında kesilmiyor
- Her iki plan da aynı `AdFreeSubscriptionModal` üzerinden yönetilecek, plan seçimi modal içinde yapılıyor
- Mevcut `$4.99 Ad-Free Harbor Pass` satın almış kullanıcılar için: aylık plana otomatik geçiş yapılıyor, bir sonraki faturalandırmaya kadar ücretsiz

---

## KONTROL LİSTESİ

Tüm bölümler uygulandıktan sonra aşağıdakileri doğrula:

- [ ] Garage'da hiçbir yerde "X GD = 1 booster" veya "500 GD" ibaresi görünmüyor
- [ ] `addSessionEarning()` artık `amount * 0.30` uyguluyor
- [ ] t6 Trawler unlock fiyatı t5 Speedster'dan yüksek (16,000 > 9,000 ✓)
- [ ] GD paket listesinde 6 paket var, en düşük $0.99 = 220 GD
- [ ] Pass Card listesinde 3 paket var
- [ ] Booster modal'da yalnızca 3 USD paketi var, GD seçeneği yok
- [ ] Bundle listesinde 4 paket var, en yüksek $49.99
- [ ] Tüm tekne fiyatları monoton artan sırada (t1=0, t2=800, ..., t10=105,000)
- [ ] Tek seferlik $4.99 Ad-Free kaldırıldı, yerine $1.99/hafta ve $4.99/ay abonelik var
- [ ] Abonelikte haftalık 150 GD/gün, aylık 300 GD/gün veriliyor
- [ ] Mevcut $4.99 sahipleri aylık plana otomatik geçirildi

---

## REFERANS: EKONOMİ ANKERLERİ

| Anker | Değer |
|---|---|
| 1 booster (çok tipli, Epik Paket bazlı) | $1.00 |
| 1 booster (tek tipli, $0.99 bazlı) | $0.33 |
| 1 GD | $0.0045 |
| $1 | 220 GD |
| Run → GD aktarım oranı | %30 |
| t2 Skiff (GD) | 800 GD ≈ $3.60 |
| t10 Legend (GD) | 105,000 GD ≈ $472 |
