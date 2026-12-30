import { Delete } from "lucide-react";
import type { LetterResult } from "@/lib/game";

/** Türkçe Q klavye dizilimi (Tekli Mod standardı). */
const ROW1 = "ERTYUIOPĞÜ".split("");
const ROW2 = "ASDFGHJKLŞİ".split("");
const ROW3 = "ZCVBNMÖÇ".split("");

/**
 * Tüm kelime oyunlarında ortak kullanılan klavye. Genişliği oyun tahtasından
 * bağımsızdır (en çok 640px); tuş yüksekliği `game-fit` ölçülerinden gelir.
 * Alt satır: solda ENTER, sağda Silme (BACK); her iki tuş sabit orantılı genişlikte.
 */
export function GameKeyboard({
  onKey,
  keyState,
  disabled = false,
  demoKey,
  className = "",
}: {
  onKey: (k: string) => void;
  keyState: Record<string, LetterResult>;
  disabled?: boolean;
  /** Eğitimde klavye kendi kendine basar: tuşlar kilitlidir, basılan tuş (varsa) vurgulanır. */
  demoKey?: string | null;
  className?: string;
}) {
  const demo = demoKey !== undefined;
  const locked = disabled || demo;

  function stateClass(k: string) {
    if (disabled) return "opacity-60";
    if (demo && demoKey === k) return "scale-90 ring-2 ring-primary brightness-125";
    return "";
  }

  function keyClass(k: string) {
    const s = keyState[k];
    return `key ${s ? `key-${s}` : ""} ${stateClass(k)}`;
  }

  return (
    <div
      className={`keyboard shrink-0 ${className}`}
      aria-hidden={demo || undefined}
      // Fareyle basılan tuş odağı almasın; yoksa fiziksel Enter o tuşu bir kez daha tetikler.
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="keyboard-row">
        {ROW1.map((k) => (
          <button
            key={k}
            type="button"
            className={keyClass(k)}
            onClick={() => onKey(k)}
            disabled={locked}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="keyboard-row">
        {ROW2.map((k) => (
          <button
            key={k}
            type="button"
            className={keyClass(k)}
            onClick={() => onKey(k)}
            disabled={locked}
          >
            {k}
          </button>
        ))}
      </div>
      <div className="keyboard-row">
        <button
          type="button"
          data-ui-sound="enter"
          className={`key key-wide ${stateClass("ENTER")}`}
          onClick={() => onKey("ENTER")}
          disabled={locked}
        >
          ENTER
        </button>
        {ROW3.map((k) => (
          <button
            key={k}
            type="button"
            className={keyClass(k)}
            onClick={() => onKey(k)}
            disabled={locked}
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          data-ui-sound="delete"
          className={`key key-wide ${stateClass("BACK")}`}
          onClick={() => onKey("BACK")}
          disabled={locked}
          aria-label="Sil"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
