/** İpucu kuralları ve yardımcıları (istemci + sunucu ortak). */
import { letters, type LetterResult } from "./game";

/** Ücretli modlarda (günlük, hikâye, maraton) bir ipucunun bedeli. */
export const HINT_COST = 30;
/** Tek kişilik modda oyun başına ücretsiz ipucu hakkı. */
export const SOLO_HINTS = 2;

export type Hint = { position: number; letter: string };

/** Henüz yeşil bilinmemiş sütunlardan rastgele birini seçer; kalmadıysa `null`. */
export function pickHintPosition(
  length: number,
  results: LetterResult[][],
  taken: number[] = [],
): number | null {
  const open = Array.from({ length }, (_, i) => i).filter(
    (i) => !taken.includes(i) && !results.some((r) => r[i] === "correct"),
  );
  return open.length ? open[Math.floor(Math.random() * open.length)] : null;
}

export function toHint(target: string, position: number): Hint {
  return { position, letter: letters(target)[position] ?? "" };
}

/** İpucuyla açılan harfleri klavyede yeşil işaretler. */
export function withHintKeys(
  keyState: Record<string, LetterResult>,
  hints: Hint[],
): Record<string, LetterResult> {
  if (!hints.length) return keyState;
  const next = { ...keyState };
  for (const h of hints) next[h.letter] = "correct";
  return next;
}

/**
 * Etkin satırdaki bir kutunun içeriği. Oyuncu o sütuna yazana kadar ipucu
 * harfi görünür; aynı harfi yazarsa kutu yeşil kalır.
 */
export function activeCell(
  draft: string,
  col: number,
  hints: Hint[],
): { letter: string; hinted: boolean } {
  const typed = [...draft][col] ?? "";
  const hint = hints.find((h) => h.position === col);
  if (hint && (!typed || typed === hint.letter)) return { letter: hint.letter, hinted: true };
  return { letter: typed, hinted: false };
}

/** Yazılmış taslak ipucu harfini örtüyorsa taslağı o sütundan itibaren siler. */
export function draftAfterHint(draft: string, hint: Hint): string {
  const chars = [...draft];
  const typed = chars[hint.position];
  return typed && typed !== hint.letter ? chars.slice(0, hint.position).join("") : draft;
}
