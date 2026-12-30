/**
 * Oyun olaylarının sesleri: hepsi Web Audio ile üretilir, ses dosyası yoktur.
 * Ezgiler do majör beşli dizidedir; üst üste gelen sesler birbirine uyar.
 */
import type { LetterResult } from "./game";
import { getSoundOutput, isSoundEnabled } from "./ui-sound";

export type GameSound =
  | "win"
  | "lose"
  | "draw"
  | "stage-clear"
  | "level-up"
  | "realm-open"
  | "prize"
  | "coin"
  | "invalid"
  | "your-turn"
  | "player-join"
  | "time-low"
  | "message";

const G3 = 196;
const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const G4 = 392;
const A4 = 440;
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const G5 = 783.99;
const A5 = 880;
const C6 = 1046.5;
const D6 = 1174.66;
const E6 = 1318.51;

type Out = { context: AudioContext; bus: AudioNode };

/** Sesler açık ve tarayıcı izin vermişse çıkışı döner; izin yoksa ses ertelenmez, atlanır. */
function output(): Out | null {
  if (!isSoundEnabled()) return null;
  const out = getSoundOutput();
  return out && out.context.state === "running" ? out : null;
}

/** Tek bir dalga: hızlı ama yumuşak başlar, `duration` boyunca söner. */
function tone(
  { context, bus }: Out,
  at: number,
  frequency: number,
  duration: number,
  peak: number,
  { type = "sine" as OscillatorType, attack = 0.008, to = frequency } = {},
): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  if (to !== frequency) oscillator.frequency.exponentialRampToValueAtTime(to, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain).connect(bus);
  oscillator.start(at);
  oscillator.stop(at + duration + 0.02);
}

/** Marimba benzeri tahta tuş. */
function mallet(out: Out, at: number, frequency: number, duration: number, peak: number): void {
  tone(out, at, frequency, duration, peak);
  tone(out, at, frequency * 4, duration * 0.25, peak * 0.14, { attack: 0.003 });
}

/** Küçük çan: uzun söner, hafif parlaktır. */
function bell(out: Out, at: number, frequency: number, duration: number, peak: number): void {
  tone(out, at, frequency, duration, peak, { attack: 0.004 });
  tone(out, at, frequency * 2.01, duration * 0.6, peak * 0.22, { attack: 0.004 });
}

/** Yumuşatılmış boru sesi. */
function horn(out: Out, at: number, frequency: number, duration: number, peak: number): void {
  const { context, bus } = out;
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(frequency * 1.5, at);
  filter.frequency.linearRampToValueAtTime(frequency * 3.5, at + 0.07);
  filter.frequency.linearRampToValueAtTime(frequency * 2, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + 0.04);
  gain.gain.setValueAtTime(peak, at + duration * 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  filter.connect(gain).connect(bus);
  for (const detune of [-5, 5]) {
    const oscillator = context.createOscillator();
    oscillator.type = "sawtooth";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = detune;
    oscillator.connect(filter);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.02);
  }
}

function coinClink(out: Out, at: number, frequency: number, peak: number): void {
  bell(out, at, frequency, 0.16, peak * 0.7);
  bell(out, at + 0.055, frequency * 1.335, 0.3, peak);
}

type Recipe = {
  /** Saniye; sıraya giren bir sonraki ezgi bu süre kadar bekler. */
  length: number;
  /** Ezgi, çalmakta olan harf seslerinin ve ezgilerin bitmesini bekler. */
  queued?: boolean;
  play: (out: Out, at: number) => void;
};

const RECIPES: Record<GameSound, Recipe> = {
  win: {
    length: 1.1,
    queued: true,
    play(out, at) {
      [C5, E5, G5, C6].forEach((f, i) => mallet(out, at + i * 0.11, f, 0.45, 0.1));
      [C5, E5, G5].forEach((f) => bell(out, at + 0.46, f, 1, 0.045));
      bell(out, at + 0.46, E6, 1.1, 0.04);
    },
  },
  lose: {
    length: 0.7,
    queued: true,
    play(out, at) {
      mallet(out, at, E4, 0.45, 0.1);
      mallet(out, at + 0.24, C4, 0.7, 0.1);
      tone(out, at + 0.24, C4 * 2, 0.5, 0.02);
    },
  },
  draw: {
    length: 0.6,
    queued: true,
    play(out, at) {
      mallet(out, at, G4, 0.4, 0.09);
      mallet(out, at + 0.2, G4, 0.55, 0.09);
    },
  },
  "stage-clear": {
    length: 0.5,
    queued: true,
    play(out, at) {
      mallet(out, at, G5, 0.25, 0.09);
      mallet(out, at + 0.1, C6, 0.5, 0.09);
    },
  },
  "level-up": {
    length: 1.8,
    queued: true,
    play(out, at) {
      horn(out, at, G4, 0.2, 0.05);
      horn(out, at + 0.18, G4, 0.14, 0.045);
      horn(out, at + 0.32, C5, 0.32, 0.055);
      [C4, E4, G4, C5].forEach((f) => horn(out, at + 0.64, f, 1.15, 0.026));
      horn(out, at + 0.64, E5, 1.15, 0.04);
      [C6, E6].forEach((f, i) => bell(out, at + 0.7 + i * 0.12, f, 0.9, 0.03));
    },
  },
  "realm-open": {
    length: 2,
    queued: true,
    play(out, at) {
      // Ağır kapının aralanması, ardından kısa boru.
      tone(out, at, 70, 0.9, 0.12, { type: "triangle", attack: 0.25, to: 105 });
      tone(out, at, 140, 0.9, 0.05, { type: "triangle", attack: 0.25, to: 210 });
      // Telefon hoparlörü kalın sesleri vermez; kapı orada bu katmanla duyulur.
      tone(out, at, 280, 0.8, 0.03, { type: "triangle", attack: 0.25, to: 390 });
      horn(out, at + 0.6, C4, 0.3, 0.05);
      horn(out, at + 0.85, G4, 0.3, 0.05);
      [C4, G4, C5, E5].forEach((f) => horn(out, at + 1.1, f, 1.1, 0.034));
    },
  },
  prize: {
    length: 0.8,
    queued: true,
    play(out, at) {
      bell(out, at, G5, 0.5, 0.075);
      bell(out, at + 0.12, C6, 0.9, 0.075);
      [E6, D6, E6].forEach((f, i) => bell(out, at + 0.3 + i * 0.09, f, 0.35, 0.022));
    },
  },
  coin: {
    length: 0.35,
    play: (out, at) => coinClink(out, at, C6, 0.065),
  },
  invalid: {
    length: 0.15,
    play(out, at) {
      tone(out, at, 330, 0.16, 0.24, { type: "triangle", attack: 0.004, to: 200 });
      tone(out, at, 660, 0.06, 0.07, { attack: 0.003, to: 400 });
    },
  },
  "your-turn": {
    length: 0.5,
    play(out, at) {
      bell(out, at, G5, 0.35, 0.085);
      bell(out, at + 0.16, C6, 0.65, 0.085);
    },
  },
  "player-join": {
    length: 0.5,
    play(out, at) {
      for (const [offset, f] of [
        [0, G4],
        [0.17, C5],
      ]) {
        mallet(out, at + offset, f, 0.28, 0.11);
        tone(out, at + offset, f / 2, 0.12, 0.08, { type: "triangle", attack: 0.004 });
      }
    },
  },
  "time-low": {
    length: 0.4,
    play(out, at) {
      mallet(out, at, A4, 0.2, 0.09);
      mallet(out, at + 0.16, A4, 0.32, 0.09);
    },
  },
  message: {
    length: 0.15,
    play: (out, at) => tone(out, at, 400, 0.15, 0.17, { attack: 0.012, to: 800 }),
  },
};

const LEAD = 0.01;

/** Sıralı seslerin bittiği an (ses saatine göre). */
let busyUntil = 0;

function queueStart(out: Out): number {
  return Math.max(out.context.currentTime + LEAD, busyUntil);
}

export function playGameSound(kind: GameSound): void {
  const out = output();
  if (!out) return;
  const { length, queued, play } = RECIPES[kind];
  const at = queued ? queueStart(out) : out.context.currentTime + LEAD;
  if (queued) busyUntil = at + length;
  play(out, at);
}

/** Kazanılan yıldız kadar, her biri biraz daha tiz çan. */
export function playStars(count: number): void {
  const out = output();
  if (!out || count <= 0) return;
  const at = queueStart(out);
  [C6, D6, E6].slice(0, count).forEach((f, i) => bell(out, at + i * 0.2, f, 0.6, 0.055));
  busyUntil = at + count * 0.2 + 0.25;
}

/** Yeşil harf: hep aynı, yumuşak başlayan sıcak nota, tiz katmanı yok. */
function correctNote(out: Out, at: number): void {
  tone(out, at, C5, 0.26, 0.075, { attack: 0.025 });
  tone(out, at, C4, 0.22, 0.045, { attack: 0.02 });
}

/**
 * Açılan satırın harf sesleri. Her ses, taşın rengi göründüğü anda çıkar.
 * @param stepMs Harfler arasındaki gecikme.
 * @param flipMs Tek taşın dönme süresi; renk ortasında görünür.
 */
export function playReveal(result: LetterResult[], stepMs: number, flipMs = 550): void {
  const out = output();
  if (!out) return;
  const start = out.context.currentTime + LEAD;
  result.forEach((r, i) => {
    const at = start + (i * stepMs + flipMs / 2) / 1000;
    if (r === "correct") correctNote(out, at);
    else if (r === "present") mallet(out, at, A4, 0.2, 0.055);
    else tone(out, at, D4, 0.1, 0.07, { type: "triangle", to: G3 });
  });
  busyUntil = start + ((result.length - 1) * stepMs + flipMs) / 1000;
}

/**
 * Altın Yağmuru efektinin sesi: giderek seyrekleşen kısık şıngırtı.
 * Dönen fonksiyon sesi yumuşakça keser.
 */
export function playCoinRain(): () => void {
  const out = output();
  if (!out) return () => {};
  const { context, bus } = out;
  const master = context.createGain();
  master.gain.value = 0.8;
  master.connect(bus);
  const start = context.currentTime + 0.3;
  const notes = [C6, D6, E6, G5 * 2, A5 * 2];
  const count = 26;
  for (let i = 0; i < count; i++) {
    const p = i / (count - 1);
    // Üs, damlaların başta sık, sonda seyrek düşmesini sağlar.
    const at = start + 3.2 * p ** 1.5 + Math.random() * 0.05;
    const f = notes[Math.floor(Math.random() * notes.length)];
    coinClink({ context, bus: master }, at, f, 0.03 * (1 - p * 0.5));
  }
  return () => {
    const now = context.currentTime;
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.15);
    setTimeout(() => master.disconnect(), 250);
  };
}
