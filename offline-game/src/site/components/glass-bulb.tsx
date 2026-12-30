/**
 * Parlayan cam ampul çizimi. İpucu butonunda ve uçuş animasyonunda aynı çizim
 * kullanılır. Cam küre 48x48'lik üst kareyi, duy ise altındaki 24 birimi kaplar;
 * `hint-flight.ts` ampulü ve kırılan parçaları bu ölçülere göre yerleştirir.
 */
export function GlassBulb({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 72" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="bulb-glass" cx="50%" cy="45%" r="58%">
          <stop offset="0" stopColor="#FFF6CF" />
          <stop offset="0.3" stopColor="#FFD561" stopOpacity="0.95" />
          <stop offset="0.68" stopColor="#D8912B" stopOpacity="0.72" />
          <stop offset="1" stopColor="#9A6326" stopOpacity="0.6" />
        </radialGradient>
        <radialGradient id="bulb-core">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.4" stopColor="#FFF0A6" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFC93F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bulb-metal">
          <stop offset="0" stopColor="#5E3414" />
          <stop offset="0.3" stopColor="#E9A864" />
          <stop offset="0.5" stopColor="#B06E31" />
          <stop offset="1" stopColor="#4A2710" />
        </linearGradient>
      </defs>
      <path
        d="M24 2C12.4 2 4 10.8 4 21.8c0 8 4.4 13 8 18.2 2.3 3.4 3.2 7 3.4 12h17.2c.2-5 1.1-8.6 3.4-12 3.6-5.2 8-10.2 8-18.2C44 10.8 35.6 2 24 2Z"
        fill="url(#bulb-glass)"
        stroke="#FFE3A6"
        strokeWidth="1.4"
      />
      <path
        d="M21 52V42l-6-17M27 52V42l6-17M21 43h6"
        fill="none"
        stroke="#FFE9B0"
        strokeWidth="0.9"
        strokeOpacity="0.85"
      />
      <ellipse cx="24" cy="24" rx="15" ry="11.5" fill="url(#bulb-core)" />
      <path
        d="m15 25 3-3 3 4 3-4 3 4 3-4 3 3"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 19.5C10.3 13.2 14 8.8 19 7.2"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M36.5 11c1.7 1.7 2.7 3.7 3.2 6"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.6"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M19 67h10l-2.5 4h-5Z" fill="#1E130C" />
      <path d="M14.5 52h19v12.5l-3 3h-13l-3-3Z" fill="url(#bulb-metal)" />
      <path
        d="M14 55.5h20M14 59.5h20M14 63.5h20"
        stroke="#3C200D"
        strokeOpacity="0.75"
        strokeWidth="1.3"
      />
      {/* Yalnızca kutuya çarpınca görünen çatlaklar. */}
      <path
        data-bulb-cracks=""
        d="m24 22-9-6-2-8M24 22l10-9 1-7M24 22l12 6 6-1M24 22l-3 11-8 4M24 22l5 13-1 12M15 16l-9 4"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeLinejoin="round"
        opacity="0"
      />
    </svg>
  );
}
