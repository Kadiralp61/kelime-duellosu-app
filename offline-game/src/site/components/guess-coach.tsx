import { useEffect, useState } from "react";
import { MessageCircleQuestion, Shuffle, X } from "lucide-react";
import { letters, type LetterResult, type WordLength } from "@/lib/game";
import { pickStarter, setCoach, useCoach } from "@/lib/coach";

/** Renkler, satırın harfleri dönmeden yazıyla ele verilmesin. */
const REVEAL_WAIT_MS = 1300;

/**
 * Boş tahtanın alt satırlarını örten açıklama; oyuncu yazmaya başlayınca kalkar.
 * Konumlanması için tahtayı saran öğe `relative` olmalıdır.
 */
export function CoachStart({
  visible,
  length,
  target,
  onStart,
}: {
  visible: boolean;
  length?: WordLength;
  /** Tarayıcıda biliniyorsa başlangıç kelimesi olarak önerilmez. */
  target?: string;
  /** Yalnızca yarışın eşit kalmasının gerekmediği modlarda verilir. */
  onStart?: (word: string) => void;
}) {
  const on = useCoach();
  if (!on || !visible) return null;
  return (
    <div className="absolute inset-x-2 bottom-2 z-10 mx-auto max-w-72 rounded-xl border border-lilac/45 bg-surface px-3 py-2.5 text-center shadow-[0_8px_24px_rgb(0_0_0/0.5)]">
      <p className="text-sm leading-snug text-foreground">
        Konu yok, aklına gelen herhangi bir kelimeyi yaz. Renkler seni doğru kelimeye götürecek.
      </p>
      {onStart && length && (
        <button
          type="button"
          onClick={() => onStart(pickStarter(length, target))}
          className="mt-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-sm font-extrabold whitespace-nowrap text-primary-foreground transition hover:brightness-105"
        >
          <Shuffle className="h-4 w-4 shrink-0 max-[340px]:hidden" />
          Nereden başlayayım?
        </button>
      )}
    </div>
  );
}

type Row = { guess: string; result: LetterResult[] };

/** Son tahminin renklerini yazıyla anlatan, klavyenin üstündeki satır. */
export function CoachLine({
  rows,
  ready,
  className = "",
}: {
  rows: Row[];
  /** Yazılan kelime tamam, ENTER bekleniyor. */
  ready: boolean;
  className?: string;
}) {
  const on = useCoach();
  const [shown, setShown] = useState(rows.length);

  useEffect(() => {
    if (rows.length <= shown) {
      setShown(rows.length);
      return;
    }
    const timer = setTimeout(() => setShown(rows.length), REVEAL_WAIT_MS);
    return () => clearTimeout(timer);
  }, [rows.length, shown]);

  if (!on) {
    return (
      <div className={`text-center ${className}`}>
        <button
          type="button"
          onClick={(e) => {
            // Odak düğmede kalırsa fiziksel Enter tahmini göndermek yerine ona basar.
            e.currentTarget.blur();
            setCoach(true);
          }}
          className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-foreground/80 [text-shadow:0_1px_4px_#18141E] hover:text-foreground"
        >
          <MessageCircleQuestion className="h-4 w-4 text-lilac" />
          Renkleri yazıyla anlat
        </button>
      </div>
    );
  }

  const row = rows[Math.min(shown, rows.length) - 1];
  return (
    <div
      className={`mx-auto flex min-h-13 w-full max-w-[40rem] [@media(max-height:600px)]:min-h-9 [@media(max-height:600px)]:py-0 items-center gap-2 rounded-xl border border-lilac/35 bg-background/90 py-1.5 pr-1 pl-3 ${className}`}
    >
      <div
        aria-live="polite"
        className="flex min-w-0 flex-1 flex-wrap justify-center gap-x-3 gap-y-0.5 text-sm leading-snug"
      >
        {ready ? (
          <p className="font-bold text-primary">Şimdi ENTER&apos;a bas.</p>
        ) : row ? (
          <ColorSummary row={row} />
        ) : (
          <p>Kelimeyi yaz, sonra ENTER&apos;a bas.</p>
        )}
      </div>
      <button
        type="button"
        aria-label="Renk anlatımını kapat"
        onClick={(e) => {
          e.currentTarget.blur();
          setCoach(false);
        }}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function ColorSummary({ row }: { row: Row }) {
  const chars = letters(row.guess);
  const pick = (result: LetterResult) => [
    ...new Set(chars.filter((_, i) => row.result[i] === result)),
  ];
  const correct = pick("correct");
  const present = pick("present");
  const found = [...correct, ...present];
  const gray = pick("absent");
  const absent = gray.filter((ch) => !found.includes(ch));
  // Aynı harf hem renkli hem griyse kelimede vardır, yalnızca bu kadar çok değildir.
  const extra = gray.filter((ch) => found.includes(ch));

  return (
    <>
      <ColorPart color="correct" name="Yeşil" chars={correct} text="yerinde" />
      <ColorPart color="present" name="Sarı" chars={present} text="var, yeri başka" />
      <ColorPart
        color="absent"
        name="Gri"
        chars={absent}
        text={found.length ? "yok" : "yok, başka harfler dene"}
      />
      <ColorPart color="absent" name="Gri" chars={extra} text="bir tane daha yok" />
    </>
  );
}

function ColorPart({
  color,
  name,
  chars,
  text,
}: {
  color: LetterResult;
  name: string;
  chars: string[];
  text: string;
}) {
  if (!chars.length) return null;
  return (
    <p className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0 rounded-sm border border-white/30"
        style={{ backgroundColor: `var(--${color})` }}
      />
      <span>
        {name}: <b className="font-extrabold">{chars.join(", ")}</b> {text}
      </span>
    </p>
  );
}
