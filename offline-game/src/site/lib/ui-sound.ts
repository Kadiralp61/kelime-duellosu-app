/**
 * Arayüz sesleri: harici ses dosyası indirmeden Web Audio API ile üretilir.
 * Tarayıcılar ilk kullanıcı etkileşiminden önce ses başlatılmasına izin
 * vermediği için AudioContext ilk tıklamada oluşturulur.
 */

const STORAGE_KEY = "kelime-duellosu:sound-enabled";
export const SOUND_CHANGE_EVENT = "ui-sound-change";

type SoundKind = "tap" | "enter" | "delete" | "confirm" | "toggle-on" | "toggle-off";

type Preset = {
  from: number;
  to: number;
  duration: number;
  peak: number;
};

// Düşük frekanslı, kısa ve yumuşak tonlar: tiz bileşen ve gürültü katmanı yok.
const PRESETS: Record<SoundKind, Preset> = {
  tap: { from: 300, to: 190, duration: 0.07, peak: 0.05 },
  enter: { from: 250, to: 330, duration: 0.08, peak: 0.05 },
  delete: { from: 210, to: 135, duration: 0.07, peak: 0.055 },
  confirm: { from: 320, to: 440, duration: 0.1, peak: 0.045 },
  "toggle-on": { from: 280, to: 420, duration: 0.11, peak: 0.045 },
  "toggle-off": { from: 360, to: 220, duration: 0.1, peak: 0.04 },
};

const MIN_INTERVAL_MS = 45;

let audioContext: AudioContext | null = null;
let lastPlayedAt = 0;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!audioContext) {
      const Ctor =
        window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioContext = new Ctor();
    }
    return audioContext;
  } catch {
    return null;
  }
}

let bus: GainNode | null = null;

/** Oyun seslerinin ortak çıkışı; üst üste binen sesler cızırdamasın diye sınırlanır. */
export function getSoundOutput(): { context: AudioContext; bus: GainNode } | null {
  const context = getContext();
  if (!context) return null;
  if (!bus) {
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    bus = context.createGain();
    bus.connect(limiter).connect(context.destination);
  }
  return { context, bus };
}

/** Çalmakta olan oyun seslerini keser. */
function silenceOutput(): void {
  bus?.disconnect();
  bus = null;
}

function addTone(
  context: AudioContext,
  start: number,
  from: number,
  to: number,
  duration: number,
  peak: number,
  type: OscillatorType,
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.01);
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Depolama kapalıysa ses yine de bu oturum için değişir.
  }
  window.dispatchEvent(new CustomEvent(SOUND_CHANGE_EVENT, { detail: enabled }));
  if (!enabled) silenceOutput();
  playSound(enabled ? "toggle-on" : "toggle-off", true);
}

function playSound(kind: SoundKind, force = false): void {
  if (!force && !isSoundEnabled()) return;

  const now = performance.now();
  if (!force && now - lastPlayedAt < MIN_INTERVAL_MS) return;
  lastPlayedAt = now;

  const context = getContext();
  if (!context) return;
  if (context.state === "suspended") void context.resume();

  const preset = PRESETS[kind];
  const variation = 0.96 + Math.random() * 0.08;
  const start = context.currentTime + 0.001;

  addTone(
    context,
    start,
    preset.from * variation,
    preset.to * variation,
    preset.duration,
    preset.peak,
    "sine",
  );
  addTone(
    context,
    start,
    preset.from * variation * 2,
    preset.to * variation * 2,
    preset.duration * 0.55,
    preset.peak * 0.12,
    "triangle",
  );
}

/**
 * Kullanıcı hareketi içinde ses bağlamını açar; böylece sunucu yanıtından sonra
 * başlayan sesler de tarayıcı tarafından engellenmez.
 */
export function primeSound(): void {
  if (!isSoundEnabled()) return;
  const context = getContext();
  if (context?.state === "suspended") void context.resume();
}

let tickNoise: AudioBuffer | null = null;

/**
 * Şans çarkının pimi ibreye değdiğinde çıkan kısa, ahşap "tık".
 * `speed` 0 (durmak üzere) ile 1 (en hızlı) arasıdır: hızlı dönüşte tıklar
 * üst üste bindiği için daha kısık ve kısa çalınır.
 */
export function playWheelTick(speed: number): void {
  if (!isSoundEnabled()) return;
  const context = getContext();
  if (!context || context.state !== "running") return;

  if (!tickNoise) {
    const length = Math.floor(context.sampleRate * 0.03);
    tickNoise = context.createBuffer(1, length, context.sampleRate);
    const data = tickNoise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }

  const start = context.currentTime + 0.002;
  const variation = 0.95 + Math.random() * 0.1;
  const level = 0.11 - 0.055 * Math.min(1, Math.max(0, speed));

  // Pimin dokunuşu: dar bantlı, yumuşatılmış gürültü.
  const noise = context.createBufferSource();
  noise.buffer = tickNoise;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1150 * variation;
  filter.Q.value = 1.4;
  const noiseGain = context.createGain();
  noiseGain.gain.value = level * 1.5;
  noise.connect(filter).connect(noiseGain).connect(context.destination);
  noise.start(start);

  // Ahşap gövde: çok kısa, alçalan üçgen dalga.
  const body = context.createOscillator();
  const bodyGain = context.createGain();
  body.type = "triangle";
  body.frequency.setValueAtTime(430 * variation, start);
  body.frequency.exponentialRampToValueAtTime(210 * variation, start + 0.035);
  bodyGain.gain.setValueAtTime(0.0001, start);
  bodyGain.gain.exponentialRampToValueAtTime(level, start + 0.002);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
  body.connect(bodyGain).connect(context.destination);
  body.start(start);
  body.stop(start + 0.05);
}

/** İpucu ampulü kırılırken çıkan çok hafif cam "çat" sesi. */
export function playGlassCrack(): void {
  if (!isSoundEnabled()) return;
  const context = getContext();
  if (!context || context.state !== "running") return;
  const start = context.currentTime + 0.002;

  // Çatlama anı: hızla sönen, yalnızca tiz kısmı kalan gürültü.
  const length = Math.floor(context.sampleRate * 0.09);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 2600;
  const gain = context.createGain();
  gain.gain.value = 0.05;
  noise.connect(filter).connect(gain).connect(context.destination);
  noise.start(start);

  // Dağılan parçaların kısa çınlaması.
  [2350, 3140, 4200].forEach((frequency, i) => {
    addTone(context, start + i * 0.022, frequency, frequency * 0.94, 0.12, 0.012, "sine");
  });
}

/** Buton, bağlantı ve benzeri etkileşimli öğeler için kısa bir tıklama sesi. */
export function playUiSound(kind: SoundKind = "tap"): void {
  playSound(kind);
}
