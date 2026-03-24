# Oyundaki Lanetler

Bu listede oyunda takip edilen 24 gerçek lanet yer alır. `none` / `Lanet Yok` durumu bir lanet değil, normal bölüm durumudur; bu yüzden ana listeye dahil edilmemiştir.

Bu dosya, sadece isim ve hikaye metinlerini değil, her lanetin oyunda teknik olarak nasıl uygulandığını da açıklar. Buradaki `Implementation` bölümleri, kart metnindeki tasarım niyetiyle motorun gerçek davranışı arasındaki farkları da özellikle belirtir.

Önemli notlar:
- Level başında aktif lanet, doğrudan `LEVEL_CONFIG[level].curse` üzerinden belirlenir.
- Kodda izlenen tüm lanetler bir level'a atanmış değildir; `random_loop` için motor desteği vardır ama mevcut `LEVEL_CONFIG` içinde doğrudan atanmış level yoktur.
- Level 85 yorumlarda lanetli bir bölüm gibi anlatılsa da teknik olarak `curse` alanı yoktur; yalnızca süre `35sn` yapılmıştır.
- Bazı lanetler tam uygulanmış, bazıları kısmen uygulanmış, bazıları ise kart metni mevcut olmasına rağmen motorda fiilen eksiktir.

Kaynaklar:
- `client/src/game/types.ts`
- `client/src/game/GameEngine.ts`
- `client/src/components/CursedLevelCard.tsx`
- `client/src/lib/i18n/tr.json`
- `client/src/pages/Game.tsx`

## Tekil Lanetler

### 1. `heavy_waters`
- Level: 62
- İsim: Ağır Sular
- Kısa etki: Tüm balıkların ağırlığı x1.5 olur.
- Açıklama: Okyanus sanki pekmezmiş gibi koyulaşır. Her av teknenin gövdesine daha sert asılır ve deponuz normalden daha hızlı dolar.

#### Implementation
- Lanet aktif olduğunda yeni spawn edilen balıkların `weight` değeri spawn aşamasında `x1.5` ile çarpılır.
- Etki geriye dönük değildir; ekranda zaten var olan balıkları sonradan ağırlaştırmaz.
- Daha ağır balıklar envantere gerçek ağırlıklarıyla girdiği için depo daha hızlı dolar ve gerçek overstorage riski artar.
- Bu lanet sadece spawn sırasında çalışır; UI'ya özel ayrı bir efekt veya overlay kullanmaz.

### 2. `fast_current`
- Level: 63
- İsim: Hızlı Akıntı
- Kısa etki: Tüm balıkların hızı x1.5 olur.
- Açıklama: Keskin bir akıntı denizi yarıp geçer ve her şey onunla birlikte hareket eder. Balıklar kancanın yanından zar zor seçilen bir gölge gibi geçerler.

#### Implementation
- Lanet aktifken spawn edilen tüm balıkların `speed` değeri `x1.5` ile çarpılır.
- Etki yine sadece yeni üretilen entity'lerde görünür; mevcut balıkların hızı sonradan güncellenmez.
- Balıkların kaçış penceresi daralır, kanca ile kesişme daha zor hale gelir ve aynı süre içinde daha az güvenli atış yapılabilir.
- Bu lanetin doğrudan storage veya market tarafında ayrı bir cezası yoktur; zorluk tamamen hareket hızından gelir.

### 3. `blind_spot`
- Level: 65
- İsim: Kör Nokta
- Kısa etki: Suyun üstteki %40'lık kısmı görüşten kapanır.
- Açıklama: Soğuk bir sis yüzeye çöker ve yukarıdaki denizi yutar. Bir zamanlar net olan her şey artık bir silüettir.

#### Implementation
- Render aşamasında su kolonunun üst `%40` kısmına siyah bir gradient overlay çizilir.
- Balıklar ve engeller fiziksel olarak yerinde kalır; yalnızca oyuncunun görüşü kapanır.
- Hitbox, çarpışma ve balık davranışı değişmez; yalnızca görsel takip zorlaşır.
- Bu yüzden lanetin etkisi refleks ve hafıza üzerinde, motor fiziği üzerinde değildir.

### 4. `reverse_current`
- Level: 66
- İsim: Ters Akıntı
- Kısa etki: Balıkların %30'u sağa doğru hareket eder.
- Açıklama: Akıntı kendi üzerine kıvrılarak her sürünün kafasını karıştırır. Bazı balıklar artık açık suya doğru hücum ederek kancadan kaçar.

#### Implementation
- Spawn sırasında `%30` olasılıkla bazı balıkların yönü ters çevrilir ve ekranın solundan sağa hareket etmeye başlar.
- Bu davranış tüm balıklar için zorunlu değildir; her spawn için ayrı ayrı zar atılır.
- Etki yine spawn anına bağlıdır; doğduktan sonra yön değişimi yapan ayrı bir sistem yoktur.
- Oyuncunun alıştığı sağdan sola akış bozulduğu için hedefleme ritmi kırılır.

### 5. `double_damage`
- Level: 67
- İsim: Çifte Hasar
- Kısa etki: Mercana çarpınca 2 hak kaybedilir.
- Açıklama: Resif düşman kesilir ve her hata iki kat daha derine iner. Kancalar çatlar ve misinalar baskı altında gerilir.

#### Implementation
- Kart metni ve tip yorumu, mercan çarpışmasının `2` hak götürmesi gerektiğini söylüyor.
- Ancak mevcut motorda mercan çarpışması için ayrı bir `-2` branch yok; normal obstacle cezası gibi tek hook kaybı uygulanıyor.
- Yani tasarım niyeti belgede var, ama fiili runtime davranışı eksik.
- Bu nedenle oyuncu hissiyatı karttaki kadar sert değil; `double_damage` şu an büyük ölçüde isim ve sunum seviyesinde kalıyor.

### 6. `economic_crisis`
- Level: 69
- İsim: Ekonomik Kriz
- Kısa etki: Tüm balıkların değeri %30 azalır.
- Açıklama: Kıyı boyunca pazarlar kurur ve fiyatlar düşer. Nadir avlar bile defterde sıradan görünür.

#### Implementation
- Lanet aktifken spawn edilen balıkların `value` değeri `0.7` ile çarpılır.
- Bu azalma balığın envantere girerken kullandığı değeri düşürdüğü için satış kazancı da doğal olarak azalır.
- Bu lanet market ekranında ayrı bir indirim/sabit vergi olarak değil, balığın temel değerini baştan küçülterek çalışır.
- Bu nedenle Economic Crisis etkisi koşu boyunca taşınır ve son satış ekranına kadar birikir.

### 7. `countdown`
- Level: 75
- İsim: Geri Sayım
- Kısa etki: Depo kapasitesi her 10 saniyede 5 azalır.
- Açıklama: Ambarınız sanki zaman onu aşındırıyormuş gibi sızdırmaya başlar. Her on saniyede bir alan daralır ve seçimler daha keskin hale gelir.

#### Implementation
- Bu lanet `updateTimers` içinde periyodik timer mantığıyla çalışır.
- Tasarım niyeti her `10sn` bir storage kapasitesinden `5` düşmektir.
- Fakat mevcut kodda aynı tetikte kapasite iki kez azaltılıyor; pratikte ilk vuruşta beklenenden daha sert düşüş oluşuyor.
- Daha kritik olan nokta, timer sayaç değeri resetlenmediği için ilk tetikten sonra koşullu blok tekrar tekrar çalışmaya başlıyor. Bu da kapasitenin hızla tabana inmesine yol açabiliyor.
- Sonuç olarak `countdown`, kart metnindekinden daha agresif ve bug'lı çalışan bir lanettir.

### 8. `skeleton_army`
- Level: 77
- İsim: İskelet Ordusu
- Kısa etki: İskelet çıkma ihtimali %80 olur.
- Açıklama: Kemikler derinlerden yürüyen bir gelgit gibi yükselir. Su, yükünüzü tüketen soluk şekillerle dolar.

#### Implementation
- `shark_skeleton` spawn'ı uygun olduğunda doğrudan literal `%80` olasılıkla iskelet seçilir.
- Geri kalan `%20` pencerede normal spawn havuzu çalışır; bu sırada curse tarafı ekstra ağırlık eklemez.
- Böylece karttaki "Skeleton spawn chance 80%" ifadesi kodda da doğrudan karşılık bulur.
- İskeletle temas edildiğinde coin cezası, panik süresi ve normal hook kaybı devreye girer; doğrudan storage kapasitesi azaltılmaz.

### 9. `fish_escape`
- Level: 87
- İsim: Balık Kaçışı
- Kısa etki: Yakalanan balığın kaçma ihtimali %30 olur.
- Açıklama: Bu gece balıklar ürkek, son saniyede kurtulup kaçıyorlar. Misinalar gevşiyor ve boş kancalar sessizce geri dönüyor.

#### Implementation
- Standart yakalama akışında, balık envantere yazılmadan hemen önce `%30` olasılıkla kaçış kontrolü yapılır.
- Kaçış olursa balık envantere eklenmez, combo sıfırlanır ve oyuncu yalnızca balon efekti görür.
- Bu kontrol `storeCatch` akışında çalıştığı için normal yakalamaları doğrudan cezalandırır.
- Özellikle pahalı veya ağır balıklarda, hem kazanç hem de storage planı bir anda bozulabilir.

### 10. `time_bomb`
- Level: 92
- İsim: Zaman Bombası
- Kısa etki: Her 8 saniyede bir rastgele envanter öğesi silinir.
- Açıklama: Kargonuz dengesizleşiyor, görünmez eller tarafından kapılmış gibi yok oluyor. Her sekiz saniyede bir şey derinliklerde kayboluyor.

#### Implementation
- Bu lanet `curseTimerMs` üzerinden sayaç tutar.
- Her `8sn` sonunda envanter boş değilse rastgele bir item doğrudan silinir.
- Silinen item gerçek inventory'den çıkarıldığı için gerçek ağırlık da azalır; bu bazen oyuncuyu overstorage'dan kurtarabilir, bazen de değerli avı yok eder.
- Etki periyodik, doğrudan ve güvenilmezdir; oyuncuya planlı bir karşı oyun alanı bırakmaz.

### 11. `dark_matter`
- Level: 93
- İsim: Karanlık Madde
- Kısa etki: Engeller görünmez olur.
- Açıklama: Deniz yatağı gölgelerle kaplı ve dünya eksik hissettiriyor. Resifleri hissedebiliyorsun ama göremiyorsun.

#### Implementation
- Kart metninde obstacle görünmezliği anlatılır.
- Ancak mevcut motor akışında `dark_matter` için obstacle render'ını kapatan veya sprite çizimini atlayan bir koşul bulunmuyor.
- Çarpışma sistemi de normal çalışıyor; engeller hâlâ fiziksel ve görsel olarak mevcut.
- Bu nedenle mevcut build'de `dark_matter` büyük ölçüde eksik implementasyona sahip görünüyor.

### 12. `chain_reaction`
- Level: 72
- İsim: Zincirleme Reaksiyon
- Kısa etki: Yakalanan balık, yakındaki balıkları da sürükler.
- Açıklama: Bir balık yükseldiğinde, diğerleri sanki kadere bağlıymış gibi onu takip eder. Su ani ve bağlantılı bir hareketle çalkalanır.

#### Implementation
- Balık envantere eklendikten sonra yakın çevrede `80px` yarıçap içinde başka balıklar taranır.
- Yalnızca gerçek balıklar çekilir; `env_bubbles`, `shell`, `gold_doubloon`, `sunken_boat`, `anchor` gibi nesneler zincire dahil edilmez.
- Yakalanan ek balıklar doğrudan envantere yazıldığı için storage bir anda sıçrayabilir.
- Bu lanet bazen bedava değer üretir, bazen de fark ettirmeden overstorage tetikleyebilir.

### 13. `invisible_fish`
- Level: 73
- İsim: Görünmez Balık
- Kısa etki: Balıklar görünmez olur.
- Açıklama: Deniz hayaletlerle dolu. Sıçramaları duyabiliyor ve akıntının değiştiğini hissedebiliyorsun ama balıkların kendileri görünmüyor.

#### Implementation
- Render tarafında bu curse için özel bir görünmezlik koşulu vardır.
- Sadece gerçek balık sınıfları görünmezleştirilir; `shell`, `gold_doubloon`, `shark_skeleton` gibi pickup/hazard tipleri bu lanetten etkilenmez.
- Hook ucuna `80px` içinde yaklaşan balıklar düşük alfa ile görünür, daha uzaktakiler hiç çizilmez.
- Hitbox ve davranış değişmez; sadece görsel görünürlük baskılanır.

### 14. `reverse_market`
- Level: 76
- İsim: Ters Pazar
- Kısa etki: Satış fiyatları %50 düşer, alış fiyatları %50 artar.
- Açıklama: Tüccarlar defterlerini ters çevirir ve kârınız küçülür. Mallar daha pahalıya mal olur ve satışlar yolculuğu zar zor karşılar.

#### Implementation
- Market ekranında `Sell All` toplamı gerçekten `%50` düşürülür.
- Grup listesinde de item satırlarının gösterilen satış değeri yarıya iner.
- Fakat alış tarafında aynı ölçüde ceza uygulanmaz; yakıt ve diğer market maliyetleri normal akıştan hesaplanır.
- Bu nedenle karttaki "Buy +50%" kısmı mevcut kodda tam karşılık bulmaz.
- Pratikte Reverse Market, satış cezası olan ama alış cezası eksik kalan yarım implementasyondur.

### 15. `random_loop`
- Level: Doğrudan atanmış level yok
- İsim: Rastgele Döngü
- Kısa etki: Kancanın salınım hızı sürekli değişir.
- Açıklama: Misina sanki huzursuz rüzgarlara yakalanmış gibi yalpalar. Kancanın ritmi asla uzun süre aynı kalmaz.

#### Implementation
- Motor içinde bu curse için gerçek bir uygulama vardır.
- Hook `idle` durumundayken salınım hızı, sinüs tabanlı bir çarpanla sürekli değişir; oyuncu her an aynı ritimde atış yapamaz.
- Bu da kanca açısının tahmin edilebilirliğini bozar ve kas hafızasını cezalandırır.
- Ancak mevcut `LEVEL_CONFIG` içinde bu curse doğrudan hiçbir level'a bağlanmamıştır; yani implementasyon hazır, içerik ataması yoktur.

### 16. `reverse_weight`
- Level: 86
- İsim: Ters Ağırlık
- Kısa etki: Ağırlık göstergesi ters çalışır.
- Açıklama: Teraziler yalan söyler ve ambar olduğundan daha hafif hissettirir. Güvenli görünen şeyler yine de sizi batırabilir.

#### Implementation
- Bu lanet gerçek sink hesabını değiştirmez; yalnızca HUD'daki storage oranını ters çevirir.
- Yani oyuncu ekranda depo az dolu sanarken gerçekte kapasite sınırına yaklaşmış olabilir.
- Overstorage kontrolü hâlâ gerçek `inventory weight > storageCapacity` kuralıyla yapılır.
- Dolayısıyla bu lanet doğrudan fiziksel değil, bilgi/UI manipülasyonu yapan bir curse'tür.

### 17. `random_curse`
- Level: 79
- İsim: Rastgele Lanet
- Kısa etki: Aktif lanet her 15 saniyede bir değişir.
- Açıklama: Okyanus tek bir kurala bağlı kalmayı reddediyor. Her on beş saniyede bir yeni bir tehlike yükselir ve eskisi kaybolur.

#### Implementation
- Kart metni periyodik curse değişimini anlatır.
- Fakat mevcut motor içinde `activeCurse` değerini her `15sn` bir yeniden seçen çalışan bir mantık bulunmuyor.
- Curse değeri level başında set ediliyor, sonrasında bu lanet için ek bir rotasyon akışı görünmüyor.
- Bu nedenle `random_curse` şu an dokümantasyonda güçlü, runtime'da ise eksik kalan lanetlerden biridir.

## Kombinasyon Lanetleri

### 18. `combo_1`
- Level: 82
- İsim: Kombo I: Ağır Sular + Hızlı Akıntı
- Kısa etki: Ağır Sular + Hızlı Akıntı birlikte aktiftir.
- Açıklama: İki lanet birleşerek tek ve ezici bir gelgit oluşturuyor. Su yoğun ve balıklar hızlı, hem güç hem de hız gerektiriyor.

#### Implementation
- `combo_1`, spawn aşamasında hem `heavy_waters` hem de `fast_current` çarpanlarını aynı anda uygular.
- Yeni balıklar hem daha ağır hem de daha hızlı doğar.
- Bu kombinasyon storage baskısı ile refleks baskısını aynı havuza koyduğu için saf ekonomi değil, tempo yönetimi cezası üretir.
- Etkiler spawn-time odaklıdır; ayrı bir UI overlay veya periyodik sayaç yoktur.

### 19. `combo_2`
- Level: 83
- İsim: Kombo II: Ekonomik Kriz + Çifte Hasar
- Kısa etki: Ekonomik Kriz + Çifte Hasar birlikte aktiftir.
- Açıklama: Pazar çökerken resifler daha da keskinleşiyor. Her hata artık zaman ve değer olarak iki katına mal oluyor.

#### Implementation
- `economic_crisis` kısmı gerçekten çalışır; spawn edilen balıkların değeri düşer.
- `double_damage` kısmı ise tekil versiyonda olduğu gibi eksiktir; obstacle cezasını ikiye katlayan sağlam bir branch bulunmaz.
- Bu yüzden combo'nun gerçek etkisi, kartta yazdığından daha çok ekonomi ağırlıklıdır.
- Oyuncu hissiyatı "hem parasal hem fiziksel çifte ceza" yerine "esas olarak düşük kazanç" tarafında yoğunlaşır.

### 20. `combo_3`
- Level: 89
- İsim: Kombo III: Ağır + Hızlı + Ekonomik
- Kısa etki: Ağır Sular + Hızlı Akıntı + Ekonomik Kriz birlikte aktiftir.
- Açıklama: Bu, tüm zorlukların aynı anda yaşandığı bir fırtına. Balıklar daha ağır, daha hızlı ve eskisinden daha değersiz.

#### Implementation
- `combo_3`, spawn-time akışında üç curse'ün de çalışan parçalarını bir araya getirir.
- Balıklar daha ağır, daha hızlı ve daha düşük değerli üretilir.
- Bu kombinasyon gerçek storage baskısını, takip zorluğunu ve gelir kaybını aynı anda artırır.
- Mevcut kod içinde en temiz çalışan kombolardan biridir; çünkü dayandığı üç alt mekanik de aktif durumdadır.

## Final Lanetleri

### 21. `final_1`
- Level: 95
- İsim: Final I: Görünmez Balık + İskelet Ordusu + Çifte Hasar
- Kısa etki: Görünmez Balık + İskelet Ordusu + Çifte Hasar birlikte aktiftir.
- Açıklama: Abis avını gizler ve suyu kemiklerle doldurur. Çarpmayı göze alamayacağınız şeylerden kaçınırken göremediğiniz şeyleri yakalamalısınız.

#### Implementation
- `skeleton_army` tarafı çalışır; uygun olduğunda literal `%80` iskelet spawn kontrolü uygulanır.
- `invisible_fish` tarafı çalışır; yalnızca gerçek balıklar gizlenir ve hook yakınında soluk görünür.
- `double_damage` tarafı da çalışır; coral çarpışması iki hook hakkı götürür.
- Bu nedenle `final_1`, pratikte en çok iskelet yoğunluğunu artıran bir final curse gibi davranır.

### 22. `final_2`
- Level: 96
- İsim: Final II: Geri Sayım + Zincirleme Reaksiyon + Hızlı Akıntı
- Kısa etki: Geri Sayım + Zincirleme Reaksiyon + Hızlı Akıntı birlikte aktiftir.
- Açıklama: Zaman daralıyor ve deniz ileriye doğru yarışıyor. Balıklar her zamankinden daha hızlı akın ederken ambarınız küçülüyor.

#### Implementation
- `fast_current` kısmı çalışır; yeni balıklar daha hızlı doğar.
- `chain_reaction` kısmı çalışır; yakalanan balık yakınındaki balıkları da envantere çekebilir.
- `countdown` kısmı ise tekil lanetteki aynı bug'lı sayaç akışını kullanır; kapasite beklenenden sert ve tekrarlı düşebilir.
- Sonuç olarak `final_2`, teoride çok güçlü bir kombo, pratikte ise özellikle countdown bug'ı yüzünden aşırı cezalandırıcı olabilir.

### 23. `final_3`
- Level: 97
- İsim: Final III: Ters Pazar + Balık Kaçışı
- Kısa etki: Ters Pazar + Balık Kaçışı birlikte aktiftir.
- Açıklama: Pazar size karşı dönüyor ve balıklar kalmayı reddediyor. Her çekiş ellerinizde yok olup gidiyor gibi.

#### Implementation
- `fish_escape` kısmı çalışır; yakalanan balık `%30` ihtimalle envantere girmeden kaçar.
- `reverse_market` kısmının satış cezası çalışır; markette satış geliri yarıya iner.
- Alış tarafındaki cezalandırma yine eksiktir; yakıt ve benzeri harcamalar kartta anlatıldığı kadar artmaz.
- Ayrıca UI tarafında bu curse yanlışlıkla `reverse_weight` ile de ilişkilendirilmiş; ağırlık göstergesi ters davranır. Bu, kartta yazmayan ekstra bir HUD etkisidir.

## Özel Son Lanet

### 24. `one_chance`
- Level: 99
- İsim: Tek Şans
- Kısa etki: Sadece tek bir olta dayanıklılığı vardır.
- Açıklama: Teknenizde yedek hata payı kalmamıştır. Temiz atışlar serbesttir ama ilk gerçek kırılma yolculuğu bitirir. Deniz sabrı değil, hatayı cezalandırır.

#### Implementation
- Level başında `hookAttempts = 1` ve `maxHookAttempts = 1` yapılır.
- Normal cast atmak bu hakkı tüketmez.
- Hook yalnızca normal kırılma koşullarında, yani obstacle / hazard çarpışmasıyla attempt düşerse biter.
- `hookAttempts` değeri `0` olduğunda standart `rod_broken` akışı çalışır.
- Sonuç olarak bu curse "tek atış" değil, "tek kırılma hakkı" mantığıyla çalışır.

## Not

Kodda ayrıca `none` adlı bir durum daha var:

- Tip: `none`
- İsim: Lanet Yok
- Açıklama: Deniz sakin ve balık bol. Yolculuk için mükemmel bir gün.

#### Implementation
- Bu bir curse değildir; normal bölüm durumudur.
- Curse kartı tetiklenmez, özel multiplier uygulanmaz, timer tabanlı curse sistemi devreye girmez.
- Yine de level'ın kendi hava durumu, spawn havuzu, obstacle yoğunluğu ve süre ayarları normal zorluk üretmeye devam eder.
