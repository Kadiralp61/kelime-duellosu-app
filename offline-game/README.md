# İnternetsiz oyun

"İnternet yok" ekranındaki **İnternetsiz Oyna** düğmesinin açtığı Tek Kişilik ve Maraton modları.
Uygulamayla birlikte gelir, hiçbir ağ isteği yapmaz, hesaba ve liderliğe bir şey yazmaz.

- `src/site/`: kelime-duellosu-wordle deposundan **değiştirilmeden** kopyalanan dosyalar. Elle düzenleme.
  Hangi sürümden alındığı `src/site/SURUM.txt` dosyasında yazar.
- `src/marathon.tsx`: sitedeki `routes/maraton.tsx` sayfasının oturum, altın ve liderlik olmayan hâli.
  Site sayfası değişirse bu dosya elle güncellenir.
- `src/shims/router.tsx`: site sayfalarının kullandığı yönlendiricinin küçük karşılığı.
- Çıktı `app/src/main/assets/offline/` altına yazılır ve depoya girer; Android Studio'da derlemek için
  Node gerekmez.

## Siteden güncelleme

```
npm ci
npm run sync -- ../../kelime-duellosu-wordle
npm run build
```
