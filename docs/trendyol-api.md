# Trendyol satıcı API araştırması

Bu not, **Türkiye Marketplace** için Trendyol'un resmi entegrasyon belgelerine göre hazırlandı. Kontrol tarihi: **10 Aralık 2026**. API sözleşmesi ve limitler değişebileceğinden entegrasyon kodlanırken bağlantılı resmi sayfalar yeniden kontrol edilmelidir.

## Erişim bilgileri

- Satıcı ID'si (`sellerId` / bazı belgelerde `supplierId`), API Key ve API Secret, satıcı panelindeki **Hesap Bilgilerim → Entegrasyon Bilgileri** sayfasından alınır. Belgeler bunların yalnızca yönetici (master user) hesabında göründüğünü söylüyor.
- Resmi entegrasyon belgeleri, anahtarlar için salt okunur kapsam/rol seçeneğini açıklamıyor. Salt okunur anahtar olup olmadığını varsaymayın; satıcı panelinden veya Trendyol API destek talebinden doğrulayın.
- Kimlik doğrulama HTTP Basic Auth'tur: kullanıcı adı API Key, parola API Secret; satıcı ID'si endpoint yolunda yer alır. PROD ve STAGE kimlik bilgileri farklı olabilir.
- Her istekte `User-Agent` zorunludur. Doğrudan kendi yazılımını kullanan satıcı için biçim `"{sellerId} - SelfIntegration"`; aracı entegratör kullanılıyorsa `"{sellerId} - {entegratör adı}"`. Entegratör adı alfanümerik ve en fazla 30 karakter olmalıdır. User-Agent eksikse 403, hatalı kimlik doğrulama 401 döner.
- API Key/Secret hiçbir zaman Git'e, istemci JavaScript'ine, loglara veya `NEXT_PUBLIC_` değişkenine konmamalıdır. İstekler sadece sunucudan yapılmalıdır.
- Referans: [2. Authorization](https://developers.trendyol.com/docs/2-authorization.md)

## Ortamlar

| Ortam | Temel adres |
| --- | --- |
| PROD | `https://apigw.trendyol.com` |
| STAGE | `https://stageapigw.trendyol.com` |

Stage erişimi için Trendyol'un test ortamı ve IP yetkilendirme adımları gerekebilir. Üretim anahtarlarını stage'de veya stage anahtarlarını üretimde kullanmayın.

- Referans: [3. Canlı-Test Ortam Bilgileri](https://developers.trendyol.com/docs/3-canl%C4%B1-test-ortam-bilgileri.md)

## Siparişler

### Kullanılacak endpoint

15 Ekim 2026'dan beri v2 kullanımı zorunludur; v1 endpoint kullanımdan kaldırılmıştır.

```text
GET /integration/order/sellers/{sellerId}/v2/orders
```

Önerilen artımlı sorgu örneği:

```text
https://apigw.trendyol.com/integration/order/sellers/{sellerId}/v2/orders?status=Created&startDate={startDate}&endDate={endDate}&orderByField=PackageLastModifiedDate&orderByDirection=DESC&size=50
```

Stage karşılığı aynı yolu `https://stageapigw.trendyol.com` altında kullanır.

### Filtreler, pencere ve sayfalama

- `startDate` / `endDate` Unix epoch milisaniyesi olarak verilir. Bu filtrelerle en fazla **14 günlük** aralık sorgulanabilir. Tarih vermeden en fazla son bir haftalık sipariş döner.
- `page` sıfır tabanlıdır. Tek istekte `size` en fazla **200** paket olabilir.
- V2'de erişilebilir kayıt penceresi toplam en fazla **10.000 shipment package ID** ile sınırlıdır; bu tek yanıt boyutu değildir, sayfalar üzerinden erişilebilen toplam penceredir. Büyük bir geçmiş taraması için güvenilir bir arşiv API'si gibi değerlendirilmemelidir.
- Desteklenen filtrelere `status`, `orderNumber`, `shipmentPackageIds`, `orderByField` ve `orderByDirection` dahildir. Sıralama alanları `PackageLastModifiedDate` veya `CreatedDate`; yönler `ASC` / `DESC`.
- Belgelerde görülen durumlar: `Awaiting`, `Verified`, `Created`, `Picking`, `Invoiced`, `Shipped`, `Delivered`, `UnDelivered`, `Returned`, `Cancelled`, `UnSupplied`, `UnPacked`, `AtCollectionPoint`. Durumları sabit ve eksiksiz bir enum varsaymayın; API yeni değerler ekleyebilir.
- `Awaiting` / `Verified` ödeme onayı bekleyebilir; belge bu siparişlerde stok işlemleri dışında işlem yapılmamasını söyler. Kısmi iptal veya paket bölme aynı `orderNumber` için yeni paket ID'si üretebilir. Kayıtları yalnızca `orderNumber` ile tekilleştirmek paketleri kaybettirebilir; paket kimliği kullanılmalıdır.
- `orderDate` milisaniye timestamp olarak GMT+3, `createdDate` GMT olarak tanımlanır. Tarih dönüşümlerinde iki alanı aynı timezone'da varsaymayın.

### Yanıt alanları ve ürün bağlantısı

- Paket düzeyinde `shipmentPackageId`, `orderNumber`, `orderDate`, `status` / `shipmentPackageStatus` ve toplam fiyat/indirim alanları bulunur.
- Her `lines[]` satırında `barcode`, `contentId`, `lineId`, `quantity`, `lineUnitPrice`, `lineGrossAmount`, `lineTotalDiscount`, satıcı/Trendyol indirimleri, `vatRate`, `currencyCode` ve `commission` (oran) gibi alanlar bulunabilir. Alanlar yeni sürümlerde artabilir.
- Ürün eşleştirmesi için sipariş satırındaki `barcode` ile ürün varyantındaki `variants[].barcode` kullanılmalı. `contentId` katalog içeriğini gösterir; tek başına satıcının varyant/barkod anahtarı değildir.
- Örnek sipariş yanıtında `commission` oranı bulunuyor, fakat komisyon tutarı alanı yok. Gerçek finansal komisyon tutarı ve mutabakat kalemleri için aşağıdaki `settlements` servisini kullanın (`commissionAmount`). Komisyon oranını tutar gibi kullanmayın.
- Sipariş örneği müşteri adresi, iletişim ve kimlik bilgileri de içerebilir. Ürün kârı için bunlar gereksizdir; uygulamada saklamayın ve istemciye döndürmeyin.

### Paket kargo maliyeti

Sipariş yanıtı, satıcının gerçek gönderi/iade kargo maliyetini güvenilir bir sipariş kalemi olarak sağlamaz. Finans belgelerinde:

1. `settlements` ve `otherfinancials`, satış, iade, indirim, komisyon, ödeme ve fatura kayıtlarını sağlar.
2. Kargo faturası seri numarası `otherfinancials` içinde `DeductionInvoices` kayıtlarından bulunur.
3. Ayrıntı, `GET /integration/finance/che/sellers/{sellerId}/cargo-invoice/{invoiceSerialNumber}/items` üzerinden alınır. Yanıtta `shipmentPackageType`, `orderNumber`, `amount`, `desi` ve paket kimliği vardır.

Bu finansal kayıtlar sipariş teslim edildikten sonra oluşabilir; dolayısıyla eksik finans kaydı varsa uygulama bunu sessizce sıfır kargo gibi yorumlamamalıdır. P1-15 varsayılan kargo ayarı ayrı ve açıkça tahmin olarak kullanılmalıdır.

- Referanslar: [Sipariş paketlerini çekme](https://developers.trendyol.com/v2.0/docs/get-order-packages-getshipmentpackages), [Cari hesap ekstresi](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu.md), [Kargo faturası detayları](https://developers.trendyol.com/docs/kargo-faturas%C4%B1-detaylar%C4%B1.md)

## Ürünler

Onaylı ürün/varyantları listelemek için v2 endpoint:

```text
GET /integration/product/sellers/{sellerId}/products/approved
```

Üretim tabanı `https://apigw.trendyol.com`, stage tabanı `https://stageapigw.trendyol.com`.

- Sayfalama: `page` sıfır tabanlı, `size` en fazla **100**. `page × size` toplamı 10.000'i aşınca `nextPageToken` kullanılmalı; bu token bir sonraki isteğe olduğu gibi gönderilir.
- `barcode` ile tek barkod, `barcodes` ile en fazla 50 barkod sorgulanabilir. Ürün değişikliklerini izlemek için `startDate`, `endDate` ve `dateQueryType` (`VARIANT_CREATED_DATE`, `VARIANT_MODIFIED_DATE`, `CONTENT_MODIFIED_DATE`) desteklenir.
- İçerik `contentId`, `productMainId`, başlık/kategori ve `variants[]` içerir. Varyantta `barcode`, `commission`, `stock.quantity`, `price.salePrice`, `price.listPrice`, `price.priceSeenByCustomer` ve `vatRate` bulunabilir.
- Bu ürün okuma endpoint'i tercih edilmeli; yazma endpoint'lerine (create/update/delete/stock) ihtiyaç yoktur.

- Referanslar: [Ürün v2 endpoint listesi](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-v2-api-endpoint.md), [Onaylı ürün filtreleme v2](https://developers.trendyol.com/docs/%C3%BCr%C3%BCn-filtreleme-onayl%C4%B1-%C3%BCr%C3%BCn-v2)

## İadeler / claim'ler

```text
GET /integration/order/sellers/{sellerId}/claims
```

Query alanları arasında `startDate`, `endDate`, `page`, `size` (en fazla 200), `claimItemStatus`, `orderNumber` ve `claimIds` bulunur. `claimIds` verilirse diğer filtreler dikkate alınmaz. Tarih filtresi claim paketinin `lastModifiedDate` alanına göre çalışır. İade öğelerinde sipariş satırı barkodu ve fiyatı, iade nedeni (`customerClaimItemReason` / `trendyolClaimItemReason`) ve öğe durumu (`claimItemStatus.name`) bulunabilir.

Bu endpoint iade/kargo ücretini doğrudan güvenilir bir parasal alan olarak sunmuyor. Gerçek iade kargo ücretini kargo faturası endpoint'indeki `shipmentPackageType = "İade Kargo Bedeli"` ve `orderNumber` ile eşleştirin; claim verisindeki müşteri notu/adresi gibi alanları tutmayın.

- Referans: [İadesi oluşturulan siparişleri çekme (getClaims)](https://developers.trendyol.com/v2.0/docs/getting-returned-orders-getclaims)

## Finans, komisyon ve kargo faturaları

Finans servisleri ayrı kayıt kümeleri döndürür. Entegrasyon başlarken bunları satış toplamı gibi tek alana indirgemeyin.

- `GET /integration/finance/che/sellers/{sellerId}/settlements` — `transactionType` veya `transactionTypes` zorunlu. Satış, iade, indirim, kupon, provizyon ve komisyon/hakediş düzeltmeleri; örnek kayıtta `barcode`, `orderNumber`, `shipmentPackageId`, `commissionRate`, `commissionAmount`, `sellerRevenue`, borç/alacak bulunur. `startDate`/`endDate` aralığı en fazla 15 gündür; `paymentDate` veya `paymentOrderId` ile de sorgulanabilir. `size` 500 veya 1000.
- `GET /integration/finance/che/sellers/{sellerId}/otherfinancials` — `Stoppage`, `PaymentOrder`, `DeductionInvoices`, `ReturnInvoice`, `CommissionAgreementInvoice` gibi finans kayıtları. Kargo faturası `DeductionInvoices` içinden belirlenir.
- `GET /integration/finance/che/sellers/{sellerId}/payment-order` — sayfa başına en fazla 10 ödeme emri; dönen `id`, settlements/otherfinancials sorgusunda `paymentOrderId` olur.
- `GET /integration/finance/che/sellers/{sellerId}/cargo-invoice/{invoiceSerialNumber}/items` — gönderi ve iade paketi kargo faturası ayrıntıları.

Komisyon oranı ürün/sipariş belgesinde, hesaplanan komisyon tutarı ise teslim sonrası finans kayıtlarında bulunabilir. Bu nedenle ürün katalogundaki `commission` tek başına geçmiş sipariş komisyonu için kesin tutar değildir.

- Referanslar: [Cari hesap ekstresi entegrasyonu](https://developers.trendyol.com/docs/cari-hesap-ekstresi-entegrasyonu.md), [Kargo faturası detayları](https://developers.trendyol.com/docs/kargo-faturas%C4%B1-detaylar%C4%B1.md)

## Hız limitleri ve hatalar

- Authorization belgesi genel olarak aynı endpoint'e 10 saniyede en fazla 50 istek, aşıldığında 429 bildiriyor.
- Daha güncel [Servis Limitleri (25 Ağustos 2026 güncellemesi)](https://developers.trendyol.com/docs/1-servis-limitleri.md), satıcının ürün listeleme limitine göre sipariş listeleme için dakikada 30 / 40 / 50 / 100 istek; iade listeleme için dakikada 1000 istek bildiriyor. Aynı doküman ürün okuma ve yazma limitlerinin bazılarını endpoint yerine servis grupları üzerinden paylaştırıyor.
- İki limit belgesi farklı granülerlikte bilgi verdiğinden istekleri her ikisine göre sınırlayın; sipariş çekmede satıcının limit seviyesi belirlenmeden en yüksek limiti varsaymayın. 429 alınca art arda tekrar göndermeyin; gecikmeli tekrar ve artımlı `lastModifiedDate`/tarih senkronizasyonu kullanın.
- Sipariş API sayfasındaki eski 1000 istek/dakika ifadesi, daha yeni servis limitleri tablosuyla çelişir. Uygulama için eski sayfa değerini kullanmıyoruz; hesap seviyesine bağlı yeni tablo esas alınmalı ve satıcı hesabında doğrulanmalıdır.

## Üçüncü taraf araç kullanımı

Herkese açık geliştirici belgeleri, satıcının doğrudan API entegrasyonu veya bir entegratör kullanabildiğini belirtiyor; ancak bağımsız üçüncü taraf kâr analiz aracının API anahtarını saklama/işleme şartlarını ve salt okunur anahtar olanağını net biçimde açıklamıyor. Kullanım şartları hakkında varsayım yapmayın. Canlı satıcı bağlamadan önce satıcının yazılı onayını alın ve Trendyol destekten güncel izin/şartları doğrulayın.

- Referans: [Trendyol Marketplace entegrasyon FAQ](https://developers.trendyol.com/v3.0/docs/4-frequently-asked-questions) (doğrudan API veya entegratör seçeneği)
- Destek: [Trendyol geliştirici destek talebi](https://developers.trendyol.com/docs/support-request.md)

## Örnek istek yanıtları

`docs/trendyol-samples/` altındaki üç JSON dosyası, resmi belgelerdeki örnek yanıtların uygulamanın ihtiyaç duyduğu alanlara indirgenmiş kesitleridir. Müşteri adı, e-posta, telefon, adres, kimlik numarası, kişisel not ve erişim anahtarı örneklere alınmamıştır. Dosyalar gerçek satıcı verisi değildir.

## Açık sorular

1. Satıcı API anahtarına okuma-only yetkisi tanımlayabiliyor mu? Resmi belgede belirtilmiyor; Trendyol destekten teyit edin.
2. Bağımsız üçüncü taraf analiz aracının API anahtarı işleyebilmesi için özel bir kayıt/izin veya sözleşme gerekiyor mu? Kamuya açık teknik belgeler bu kullanım şartlarını açıklamıyor.
3. Sipariş limitindeki 30/40/50/100 req/min hesabın ürün listeleme kotasına bağlıdır; bağlanacak pilot satıcıların kotası doğrulanmalı.
4. Teslim edilmemiş siparişlerde gerçek kargo faturası henüz oluşmadıysa kâr ekranı maliyetini P1-15'in varsayılan/elle girilen kargo maliyetiyle nasıl göstereceğimiz ürün kararı gerektirir.
5. Finans satırlarında tarih aralığı en fazla 15 gün ve kayıtlar teslimattan sonra oluşabildiği için senkronizasyon penceresi, güncelleme ve tekrar çekme stratejisi P1-12 tasarımında kararlaştırılmalı.

## Karar: kullanacağımız endpoint'ler

1. Siparişler: `GET /integration/order/sellers/{sellerId}/v2/orders`; düzenli olarak küçük tarih aralıkları ve paket son değiştirilme zamanına göre artımlı çekim. V1 kullanılmayacak.
2. Ürünler: `GET /integration/product/sellers/{sellerId}/products/approved`; barkod ile sipariş satırına bağla, `nextPageToken` sayfalamasını destekle.
3. İadeler: `GET /integration/order/sellers/{sellerId}/claims`; claim durum/tarihlerini çek, parasal kargo maliyetini bu endpoint'ten türetme.
4. Gerçek komisyon ve teslimat sonrası finans kalemleri: `settlements`, `otherfinancials` ve `payment-order` servislerini ilgili işlem tipleriyle kullan.
5. Gerçek gönderi/iade kargo bedeli: `DeductionInvoices` kaydından kargo fatura seri numarasını bulup `cargo-invoice/.../items` ile al; `orderNumber` ve gönderi/iade paket türüne göre eşleştir.
6. Tüm çağrılar sunucu tarafında Basic Auth + zorunlu User-Agent ile yapılır; anahtarlar şifreli tutulur. P1-12 veritabanı/istemciye yalnızca ürün kârı için gereken alanları alır, müşteri PII'sini saklamaz.
