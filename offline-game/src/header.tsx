import { useEffect, useState } from "react";
import { Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { BRAND } from "@/config/brand";
import { isSoundEnabled, setSoundEnabled, SOUND_CHANGE_EVENT } from "@/lib/ui-sound";
import { ONLINE_URL, useOnline } from "./connection";

/** Sitedeki üst menünün hesap ve sayfa bağlantıları olmayan hâli. */
export function OfflineHeader() {
  const online = useOnline();
  const [soundOn, setSoundOn] = useState(isSoundEnabled);

  useEffect(() => {
    const sync = () => setSoundOn(isSoundEnabled());
    window.addEventListener(SOUND_CHANGE_EVENT, sync);
    return () => window.removeEventListener(SOUND_CHANGE_EVENT, sync);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#18141E]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <img
            src="/logo-amblem.webp"
            alt={`${BRAND.name} logosu`}
            width={176}
            height={176}
            className="h-9 w-9 shrink-0 object-contain sm:h-12 sm:w-12"
          />
          <span className="brand-crystal relative inline-flex shrink-0 whitespace-nowrap font-display text-[17px] font-bold min-[400px]:text-[19px] sm:text-2xl">
            <span aria-hidden="true" className="brand-glow absolute inset-0 px-0.5">
              {BRAND.name}
            </span>
            <span className="relative inline-block overflow-hidden rounded-sm px-0.5 text-transparent">
              {Array.from(BRAND.name).map((char, i) => (
                <span
                  key={i}
                  className="brand-letter inline-block"
                  style={{ backgroundPositionX: `${i * -23}px` }}
                >
                  {char}
                </span>
              ))}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5 min-[390px]:gap-2">
          {online ? (
            <a
              href={ONLINE_URL}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-extrabold whitespace-nowrap text-primary-foreground transition hover:brightness-105"
            >
              <Wifi className="h-4 w-4" />
              Çevrimiçine dön
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-surface px-3 py-1.5 text-xs font-bold text-[#D7D2E2]">
              <WifiOff className="h-3.5 w-3.5" />
              İnternetsiz
            </span>
          )}
          <button
            type="button"
            data-no-ui-sound
            onClick={() => setSoundEnabled(!soundOn)}
            aria-label={soundOn ? "Ses efektlerini kapat" : "Ses efektlerini aç"}
            aria-pressed={soundOn}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-surface text-white/90 transition hover:bg-white/10"
          >
            {soundOn ? <Volume2 className="h-4.5 w-4.5" /> : <VolumeX className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
