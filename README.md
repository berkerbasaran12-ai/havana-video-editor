# Havana

Havana Dijital'in ekip içi video sistemi (Claude Code plugin'i).

- **Kurgu (Havana Video Editor):** Dikey konuşma videolarını kısa stil kodlarıyla (H10 C9 L4 X1 gibi) 9:16 kurguya çevirir. 142 stilin Türkçe görsel rehberi içinde.
- **`/havana:analiz`:** Bir referans videoyu kare kare çözer: yapı, geçişler, grafikler, altyazı, font, konum. Bulguları stil kodlarına çevirir. Video yüklenmez; transkript için sadece ses OpenAI'ye gider (istenirse o da yerelde).
- **`/havana:onizleme`:** Videoyu yanında zaman damgalı not kutusuyla açar. Notlarını yazarsın, Claude okuyup uygular ve ✓ işaretler.

## Kurulum (bir kere)

Claude Code'da:

```
/plugin marketplace add berkerbasaran12-ai/havana-video-editor
/plugin install havana@havana
```

GitHub hesabı gerekmez, repo herkese açık.

Gerekenler:
- **ffmpeg:** Windows'ta `winget install Gyan.FFmpeg`.
- **OpenAI API anahtarı** (transkript için): herkes kendi anahtarını `~/.havana/openai-key.txt` dosyasına koyar. Windows'ta yol `C:\Users\<ad>\.havana\openai-key.txt`. `OPENAI_API_KEY` ya da anahtar dosyasının yolunu tutan `HAVANA_OPENAI_KEY_FILE` ortam değişkeni de olur. Anahtar repoya konmaz; kullanım kendi OpenAI hesabından ücretlendirilir.
- **Yerel Whisper** (isteğe bağlı, analizde anahtar yoksa kullanılır): whisper filtreli ffmpeg ve `~/.cache/whisper/ggml-large-v3-turbo-q5_0.bin` (ya da `HAVANA_WHISPER_MODEL`).
- **Node.js 18+**
- **HyperFrames** (kurgu için):

```
/plugin marketplace add heygen-com/hyperframes
/plugin install hyperframes@hyperframes
```

## Güncelleme

Claude Code'da `/havana:guncelle` yaz ya da "havana update" de, sonra Claude Code'u yeniden başlat.

Komut sende yoksa (v1.5.0 öncesi) terminalde:

```
claude plugin marketplace update havana
claude plugin update havana@havana
```

Sonra Claude Code'u yeniden başlat. Claude Code içinden de `/plugin` menüsünden güncelleyebilirsin.

`/plugin` menüsünden **havana** için otomatik güncellemeyi açarsan Claude Code her açılışta yeni sürümü kendisi çeker.

## Kullanım

- **Stilleri göster:** rehber tarayıcıda açılır. Beğendiğin stillerde **Ekle**'ye bas, **Promptu kopyala**'ya tıkla.
- **Kurgu:** Kopyaladığın metni videonun yoluyla birlikte yapıştır: `~/Downloads/ham.mp4 videosunu H10 C9 L4 X1 M1 S2 ile kurgula`
- **`/havana:analiz ~/Downloads/referans.mp4`:** Rapor `analiz/<video-adı>/rapor.html` olarak çıkar.
- **`/havana:onizleme ~/Downloads/kurgu-v001.mp4`:** önizleme tarayıcıda açılır. Notların bitince **notları yazdım** de. Notlar bilgisayarında, videonun yanındaki `onizleme-notlar/` klasöründe kalır.

## Geliştirenler için

| Ne | Nerede |
|---|---|
| Stiller (tek kaynak) | `skills/havana-video-editor/guide/styles.js` |
| Stil çizimleri | `guide/sketches.js` |
| Kurgu kuralları | `skills/havana-video-editor/kurallar.md` |
| Kurgu akışı ve ev kuralları | `skills/havana-video-editor/SKILL.md` |
| Analiz akışı | `skills/analiz/SKILL.md` |
| Analiz yardımcı script'i | `skills/analiz/scripts/hazirla.mjs` |
| Transkript script'i | `skills/havana-video-editor/scripts/transkript.mjs` |
| Rapor şablonu | `skills/analiz/rapor-sablon.html` |
| Önizleme akışı | `skills/onizleme/SKILL.md` |
| Önizleme sayfası ve script'i | `skills/onizleme/sayfa.html`, `skills/onizleme/scripts/onizleme.mjs` |

- Stil değiştirdikten sonra `node scripts/build-styles-md.js` çalıştır (styles.md yeniden üretilir).
- Yayınlamadan önce `.claude-plugin/plugin.json` içindeki `version` numarasını artır (1.1.0 → 1.2.0). Sürüm artmazsa ekip güncellemeyi almaz.
