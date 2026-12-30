import { useEffect, useRef, useState } from "react";
import { Check, Coins } from "lucide-react";
import { GlassBulb } from "@/components/glass-bulb";
import { HINT_COST, type Hint } from "@/lib/hint";
import { flyBulbToTile } from "@/lib/hint-flight";
import { errorCode, describeError } from "@/lib/messages";
import { primeSound } from "@/lib/ui-sound";

const NOTICE_MS = 2400;

/**
 * Ampullü ipucu butonu. İpucunu `request` ile alır, ampulü etkin satırdaki
 * kutuya uçurur ve ampul kırılınca `onReveal` çağırır. İşlem sürerken yeni
 * tıklamalar yok sayılır; `onBusy` ile oyun ekranı da kilitlenir.
 */
export function HintButton({
  gameId,
  row,
  left,
  total,
  free = false,
  gold = null,
  disabled = false,
  request,
  onReveal,
  onBusy,
}: {
  /** Kelime değişince değişir; eski kelimenin ipucu yeni tahtaya işlenmez. */
  gameId: string;
  /** Ampulün uçacağı etkin satır. */
  row: number;
  left: number;
  total: number;
  free?: boolean;
  /** Biliniyorsa bakiye; yetersizse sunucuya gidilmez. */
  gold?: number | null;
  disabled?: boolean;
  request: () => Promise<Hint>;
  onReveal: (hint: Hint) => void;
  onBusy: (busy: boolean) => void;
}) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const lockRef = useRef(false);
  const gameRef = useRef<string | null>(gameId);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    gameRef.current = gameId;
    setNotice(null);
    return () => {
      gameRef.current = null;
    };
  }, [gameId]);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(id);
  }, [notice]);

  async function handleClick() {
    const button = buttonRef.current;
    if (!button || lockRef.current || disabled || left <= 0) return;
    // Odak butonda kalırsa fiziksel Enter tahmin yerine butona basar.
    button.blur();
    if (!free && gold !== null && gold < HINT_COST) {
      setNotice("Yetersiz altın");
      return;
    }
    lockRef.current = true;
    setBusy(true);
    onBusy(true);
    setNotice(null);
    primeSound();
    const startedIn = gameId;
    try {
      const hint = await request();
      if (gameRef.current !== startedIn) return;
      await flyBulbToTile(button, row, hint.position);
      if (gameRef.current === startedIn) onReveal(hint);
    } catch (e) {
      const code = errorCode(e);
      setNotice(
        code === "INSUFFICIENT_GOLD"
          ? "Yetersiz altın"
          : code === "AUTH_REQUIRED"
            ? "İpucu için giriş yap"
            : describeError(e, "İpucu alınamadı. Tekrar dene."),
      );
    } finally {
      lockRef.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  const used = left <= 0;
  const label = free
    ? `İpucu al, ${left}/${total} hak kaldı`
    : used
      ? "İpucu hakkı kullanıldı"
      : `İpucu al, ${HINT_COST} altın`;

  return (
    <div className="relative shrink-0 whitespace-nowrap">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => void handleClick()}
        disabled={disabled || used || busy}
        aria-label={label}
        title={label}
        className={`inline-flex h-9 items-center gap-1 rounded-xl border border-primary/70 bg-surface px-2 text-xs font-extrabold text-primary transition hover:border-primary disabled:cursor-default ${
          busy ? "animate-pulse" : "disabled:opacity-80"
        }`}
      >
        <GlassBulb className="h-6 w-4 drop-shadow-[0_0_5px_rgba(245,176,39,0.85)]" />
        {free ? (
          <span>
            {left}/{total}
          </span>
        ) : used ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <span className="inline-flex items-center gap-0.5">
            {HINT_COST}
            <Coins className="h-3 w-3" />
          </span>
        )}
      </button>
      {notice && (
        <p
          role="status"
          className="absolute right-0 top-full z-40 mt-1.5 w-max max-w-[13rem] whitespace-normal rounded-lg border border-primary/40 bg-surface px-3 py-1.5 text-center text-xs font-bold text-foreground shadow-lg animate-fade-in"
        >
          {notice}
        </p>
      )}
    </div>
  );
}
