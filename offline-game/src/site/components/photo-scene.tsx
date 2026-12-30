const SCENES = {
  /** Maraton: saray salonu */
  marathon: { base: "/marathon/salon", width: 1479 },
  /** Tek Kişilik: gece kütüphanesi */
  solo: { base: "/solo/kutuphane", width: 1476 },
  /** Ana sayfa, menü sayfaları ve Eğitim: saray kütüphanesi */
  home: { base: "/home/saray", width: 1443 },
} as const;

/*
 * Tek görselden oluşan sayfa sahnesi. Yatay ekranda manzaranın tamamı, dikey ekranda
 * iki yanı birbirine yaklaştırılmış dar kompozisyonu gösterilir.
 */
export function PhotoScene({
  scene,
  fullScreen = false,
}: {
  scene: keyof typeof SCENES;
  /** Üst menüsü olmayan tam ekran katmanlarda sahne en üstten başlar. */
  fullScreen?: boolean;
}) {
  const { base, width } = SCENES[scene];
  // Kayan sayfada adres çubuğu açılıp kapanırken görsel yeniden ölçeklenip zıplamasın
  const box = fullScreen
    ? "inset-y-0"
    : scene === "home"
      ? "top-16 h-[calc(100lvh-4rem)]"
      : "top-16 bottom-0";
  return (
    <div
      aria-hidden="true"
      data-scene={scene}
      className={`pointer-events-none fixed inset-x-0 -z-10 overflow-hidden bg-background ${box}`}
    >
      <picture key={scene}>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`${base}-dikey.webp`} />
        <img
          src={`${base}-${width}.webp`}
          srcSet={`${base}-${width}.webp ${width}w, ${base}-${width * 2}.webp ${width * 2}w`}
          sizes="max(100vw, 241vh)"
          alt=""
          decoding="async"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
      </picture>
    </div>
  );
}
