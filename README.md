# Ses Bahçesi

Tarayıcıda çalışan, adım adım melodiler üreten küçük bir Web Audio deneyimi. Nota hücrelerini seçerek kendi döngünü kur; sesler yalnızca cihazında, tarayıcı içinde üretilir.

![Ses Bahçesi uygulama ekranı](screenshot.png)

## Özellikler

- Beş notalı pentatonik dizi üzerinde sekiz adımlı melodi düzenleme
- Kullanıcı başlattığında Web Audio ile sentezlenen ses ve döngü oynatma
- Tempo (60–180 BPM) ve ses düzeyi ayarı
- Rastgele dizi oluşturma ve diziyi temizleme
- Çalınan adımı görsel olarak vurgulama
- Dizi ve ayarları tarayıcının yerel depolama alanında saklama
- Klavye ile kullanılabilen, etiketlenmiş düğmeler ve hareket azaltma tercihi desteği

## Çalıştırma

`index.html` dosyasını güncel bir tarayıcıda açman yeterli; kurulum, sunucu veya internet bağlantısı gerekmez. Ses tarayıcı tarafından engellenebileceği için çalmayı Başlat düğmesine tıklayarak başlat.

## Tarayıcı ve ses notları

Ses üretimi Web Audio API'ye bağlıdır; güncel tarayıcıların çoğu destekler, ancak eski tarayıcılarda veya kısıtlı web görünümlerinde çalışmayabilir. Tarayıcı sessiz modda, ses izni kapalı ya da cihazın ses çıkışı kullanılamaz durumdaysa ses duyulmayabilir. `file://` altında yerel depolama davranışı tarayıcıya göre değişebilir; saklama kullanılamazsa dizi o oturumda çalışmaya devam eder fakat sayfa kapatılınca kaybolabilir.

## Gizlilik

Uygulama ağ isteği göndermez, CDN veya harici kaynak kullanmaz, izleme yapmaz. Dizi ve ayarlar yalnızca bu tarayıcıdaki yerel depolama alanına yazılır.

## Test

Saf dizi işlemlerini Node.js'in yerleşik test aracıyla çalıştır:

```sh
node --test
```
