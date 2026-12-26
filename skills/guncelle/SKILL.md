---
name: guncelle
description: Havana plugin'ini son sürüme günceller. Kullanıcı /havana:guncelle yazdığında, "havana update", "havana'yı güncelle", "havana plugin'ini güncelle" dediğinde kullan. Video, kurgu ya da başka bir şeyi güncelleme isteklerinde kullanma.
---

# Havana'yı güncelle

1. Terminalde sırayla çalıştır; ilki hata verirse ikinciye geçme:

```
claude plugin marketplace update havana
claude plugin update havana@havana
```

2. Sonucu tek iki satırla söyle:
   - **Güncellendi:** eski ve yeni sürüm. Yeni sürüm Claude Code yeniden başlatılınca devreye girer; bunu mutlaka söyle.
   - **Zaten güncel:** sürüm numarası.
   - **Hata:** hatayı olduğu gibi aktar. `claude` komutu bulunamazsa kullanıcı `/plugin` menüsünden güncelleyebilir. Plugin başka bir kapsamda kuruluysa `claude plugin list` ile kapsamı bul ve ikinci komuta `--scope <kapsam>` ekle.

Başka plugin'leri güncelleme, ayar dosyalarını elle değiştirme.

Kullanıcı bunu her seferinde yapmak istemezse: `/plugin` → Marketplaces → havana → Enable auto-update.
