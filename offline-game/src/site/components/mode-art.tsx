/**
 * Ana sayfadaki mod kartlarının illüstrasyonları.
 * Dosyalar public/modes altında, saydam zeminli AVIF ve eski
 * tarayıcılar için WebP olarak durur. Görsel değişince ikisi de yenilenir.
 */
const MODE_IMAGES = {
  marathon: { src: "/modes/maraton", width: 521, height: 516 },
  story: { src: "/modes/kraliyet", width: 541, height: 513 },
  daily: { src: "/modes/gunluk", width: 491, height: 427 },
  duel: { src: "/modes/duello", width: 495, height: 438 },
  solo: { src: "/modes/tek-kisilik", width: 618, height: 524 },
} as const;

export type ModeImage = keyof typeof MODE_IMAGES;

export function ModeArt({ mode }: { mode: ModeImage }) {
  const image = MODE_IMAGES[mode];
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={`${image.src}.avif`} />
      <img
        src={`${image.src}.webp`}
        width={image.width}
        height={image.height}
        alt=""
        draggable={false}
        decoding="async"
        className="art-float pointer-events-none h-[162px] w-full max-w-[220px] select-none object-contain sm:h-[212px]"
      />
    </picture>
  );
}
