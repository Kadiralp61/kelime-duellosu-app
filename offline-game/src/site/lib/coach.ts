import { useSyncExternalStore } from "react";
import type { WordLength } from "./game";

/** Oyuncunun kendi seçimi: "on" veya "off". Seçmediyse ilk oyunlarda açıktır. */
const CHOICE_KEY = "kelimeris:coach";
const GAMES_KEY = "kelimeris:coach-games";
/** Renk anlatımı bu kadar oyundan sonra kendiliğinden kapanır. */
const COACHED_GAMES = 3;

const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Depolama kapalıysa anlatım açık kalır, oyun etkilenmez.
  }
  for (const listener of listeners) listener();
}

function isCoachOn(): boolean {
  const choice = read(CHOICE_KEY);
  return choice ? choice === "on" : Number(read(GAMES_KEY) ?? 0) < COACHED_GAMES;
}

export function setCoach(on: boolean) {
  write(CHOICE_KEY, on ? "on" : "off");
}

/** Her biten oyunda bir kez çağrılır. */
export function countCoachedGame() {
  const games = Number(read(GAMES_KEY) ?? 0);
  if (games < COACHED_GAMES) write(GAMES_KEY, String(games + 1));
}

export function useCoach(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isCoachOn,
    () => false,
  );
}

/** Harfleri birbirinden farklı, sık kullanılan harflerden oluşan sıradan kelimeler. */
const STARTERS: Record<WordLength, readonly string[]> = {
  5: ["KALEM", "KADIN", "RESİM", "KEMAN", "BİLET", "YAKIN", "SERİN", "DEMİR"],
  6: ["MARKET", "SİNEMA", "YASTIK", "MEYDAN", "KALİTE", "TERLİK"],
  7: ["SERAMİK", "MERAKLI", "BAKTERİ", "KRİSTAL"],
};

/** Rastgele bir başlangıç kelimesi. `target` biliniyorsa o kelime önerilmez. */
export function pickStarter(length: WordLength, target?: string): string {
  const pool = STARTERS[length].filter((word) => word !== target);
  return pool[Math.floor(Math.random() * pool.length)];
}
