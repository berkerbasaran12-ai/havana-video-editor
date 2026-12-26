---
name: onizleme
description: Bir videoyu ya da video serisini tarayıcıda, yanında zaman damgalı not kutusuyla açar; sonra yazılan notları okuyup uygular. Kullanıcı /havana:onizleme yazdığında, "önizlemeyi aç", "not alabileceğim sayfayı aç", "notları yazdım", "notlarımı oku", "notları uygula" dediğinde kullan.
---

# Önizleme ve notlar

Script bu skill'in klasöründe: `scripts/onizleme.mjs`. Node 18+ yeterli, kurulum gerekmez.

## Aç

```
node "<skill>/scripts/onizleme.mjs" ac <video|html|klasör>...
```

- Sunucu kapanana kadar çalışır, bu yüzden arka planda başlat. Yazdırdığı adresi kullanıcıya ver.
- Çok video tek sayfada, üstteki menüyle açılır. Klasör verilirse içindeki videolar alınır.
- HTML önizleme de verilebilir; zaman, sayfadaki ilk `<video>` öğesinden okunur. HTML'in klasöründeki dosyalar da yerel olarak açılır.
- Notlar ilk videonun yanındaki `onizleme-notlar/` klasöründe durur (`--notlar <klasör>` ile değişir). Port doluysa `--port` ver.
- Sayfa sadece bu bilgisayardan açılır, hiçbir şey buluta gitmez.

Kullanıcıya tek satırla anlat: yazmaya başlayınca video durur ve o an nota eklenir; bitince "notları yazdım" desin.

## Notları oku ve uygula

```
node "<skill>/scripts/onizleme.mjs" oku <adres|notlar-klasörü>
node "<skill>/scripts/onizleme.mjs" tamam <adres|notlar-klasörü> <video-id> <not-id>...
```

1. Bütün notları oku. Her notun zamanındaki kareye bak: ekranda ne var, neye itiraz ediliyor?
2. Notları topluca uygula, değişen kareleri kontrol et.
3. Sadece gerçekten uyguladıklarını `tamam` ile ✓ işaretle. Uygulamadığın ya da emin olmadığın notu söyle.
4. Aynı dosya güncellendiyse yeni sekme açma, "sayfayı yenile" de. Yeni sürüm yeni dosya adıysa önizlemeyi o dosyayla yeniden başlat; onun not listesi ayrıdır.

## Linkle paylaş (isteğe bağlı)

```
node "<skill>/scripts/onizleme.mjs" paket <boş-klasör> <video|klasör>...
```

PHP 7.4+ çalışan bir sunucuya yüklenecek klasörü hazırlar; hiçbir yere yüklemez. Yükledikten sonra `notlar/` klasörünün yazılabilir olması gerekir, `oku` ve `tamam` sayfanın adresiyle çalışır.

- Adresi bilen herkes videoyu izler, notları okur ve değiştirir. Yüklemeden önce bunu kullanıcıya söyle ve onay al; gerekirse klasöre sunucudan şifre koy (o zaman `oku` ve `tamam` adresle çalışmaz).
- Güncellerken sunucudaki `notlar/` klasörünü silme.
- Sunucu adresi ve erişim bilgisi bu repoya yazılmaz.
