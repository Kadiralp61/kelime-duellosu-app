import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, Play, RotateCcw } from "lucide-react";
import { ConfettiBurst } from "@/components/confetti-burst";
import { PhotoScene } from "@/components/photo-scene";
import { GameKeyboard } from "@/components/game-keyboard";
import { evaluateGuess, letters, MAX_GUESSES, WORD_LEN, type LetterResult } from "@/lib/game";
import { useStoryPlaying } from "@/lib/game-chrome";
import { closeTutorial, isTutorialDone, openTutorial, useTutorialOpen } from "@/lib/tutorial";
import { playGameSound, playReveal } from "@/lib/game-sound";
import { playUiSound } from "@/lib/ui-sound";

const TARGET = "BALIK";
/** İlk tahminde üç renk birden çıkar; ikincide sarı K sona geçip yeşil olur. */
const GUESSES = ["KADIN", "YAZIK", TARGET].map((word) => ({
  chars: letters(word),
  result: evaluateGuess(word, TARGET),
}));

/** Süreli ve sıralı düello odası dışında, oyuna ilk girilebilen sayfalar. */
const AUTO_OPEN_PATHS = ["/", "/daily", "/solo", "/story", "/maraton", "/oyunlar"];

const START_DELAY = 700;
const LETTER_DELAY = 380;
const FLIP_STAGGER = 180;
const FLIP_DURATION = 550;
const REVEAL_DURATION = FLIP_STAGGER * (WORD_LEN - 1) + FLIP_DURATION;

type Step = {
  /** Bu adımda oynanmış olan son tahmin; -1 iken tahta boştur. */
  row: number;
  /** Tahmin yazılırken görünen metin. */
  typing?: ReactNode;
  /** Anlatılan renk; satırdaki diğer harfler soluklaşır. */
  focus?: LetterResult;
  title: ReactNode;
  text: ReactNode;
};

const STEPS: Step[] = [
  {
    row: -1,
    title: "Gizli kelimeyi bul",
    text: "5 harfli bir kelime saklı, 6 hakkın var. Ben çözerken izle, renkleri hemen anlayacaksın.",
  },
  {
    row: 0,
    typing: "Aklıma gelen herhangi bir kelimeyle başlıyorum: KADIN. Yazdım, şimdi ENTER.",
    focus: "correct",
    title: <ColorName result="correct" />,
    text: "A ve I kelimede var, yerleri de doğru.",
  },
  {
    row: 0,
    focus: "present",
    title: <ColorName result="present" />,
    text: "K kelimede var ama yeri burası değil.",
  },
  {
    row: 0,
    focus: "absent",
    title: <ColorName result="absent" />,
    text: "D ve N bu kelimede hiç yok.",
  },
  {
    row: 1,
    typing: "A ve I yerinde kalsın. K harfini sona alıyorum, D ve N'yi artık kullanmıyorum.",
    focus: "correct",
    title: "K yerini buldu",
    text: "Sarı harfi taşıdım, yeşil oldu. Y ve Z ise gri, onları da eledim.",
  },
  {
    row: 2,
    typing: "Elimde _ A _ I K var. Boşluklara B ve L'yi deniyorum.",
    title: "Kelime BALIK!",
    text: "Üçüncü tahminde buldum. Şimdi sıra sende.",
  },
];

function ColorName({ result }: { result: LetterResult }) {
  const label = { correct: "Yeşil", present: "Sarı", absent: "Gri" }[result];
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-5 w-5 rounded border border-white/25"
        style={{ backgroundColor: `var(--${result})` }}
      />
      {label}
    </span>
  );
}

/** İlk ziyarette açılan, BALIK kelimesini kendi kendine çözen eğitim. */
export function Tutorial() {
  const open = useTutorialOpen();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (AUTO_OPEN_PATHS.includes(pathname) && !isTutorialDone()) openTutorial();
  }, [pathname]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && closeTutorial()}>
      <DialogPrimitive.Portal>
        <TutorialScreen />
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Eğitimin arkasında yarım bırakılmaması gereken bir oyun var mı? */
function hasOpenGame(pathname: string, storyPlaying: boolean): boolean {
  return (
    pathname === "/daily" ||
    pathname.startsWith("/room/") ||
    storyPlaying ||
    // Tek kişilik ve maratonda tahta yalnızca oyun sürerken vardır.
    document.querySelector("[data-tile]") !== null
  );
}

function TutorialScreen() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const storyPlaying = useStoryPlaying();
  const [stepIndex, setStepIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  /** Renkleri açılmaya başlayan satır sayısı. */
  const [revealed, setRevealed] = useState(0);
  /** Animasyonu biten (anlatımına geçilen) satır sayısı. */
  const [settled, setSettled] = useState(0);
  const screen = useRef<HTMLDivElement>(null);

  const step = STEPS[stepIndex];
  const playing = step.row >= settled;
  const finished = stepIndex === STEPS.length - 1 && !playing;

  // Tahmini harf harf yazar, ENTER'a basar, renkleri açar.
  useEffect(() => {
    if (!playing) return;
    const row = step.row;
    const timers: number[] = [];
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const press = (ms: number, key: string, run: () => void) => {
      at(ms, () => {
        setPressedKey(key);
        playUiSound(key === "ENTER" ? "enter" : "tap");
        run();
      });
      at(ms + 200, () => setPressedKey(null));
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      setTyped(WORD_LEN);
      at(1500, () => {
        setRevealed(row + 1);
        setSettled(row + 1);
      });
    } else {
      GUESSES[row].chars.forEach((ch, i) =>
        press(START_DELAY + i * LETTER_DELAY, ch, () => setTyped(i + 1)),
      );
      const enterAt = START_DELAY + WORD_LEN * LETTER_DELAY + 250;
      press(enterAt, "ENTER", () => {
        setRevealed(row + 1);
        playReveal(GUESSES[row].result, FLIP_STAGGER, FLIP_DURATION);
        if (row === GUESSES.length - 1) playGameSound("win");
      });
      at(enterAt + REVEAL_DURATION + 150, () => setSettled(row + 1));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [playing, step.row]);

  const keyState = useMemo(() => {
    const state: Record<string, LetterResult> = {};
    const rank = { absent: 0, present: 1, correct: 2 };
    for (const { chars, result } of GUESSES.slice(0, settled)) {
      chars.forEach((ch, i) => {
        if (!state[ch] || rank[result[i]] > rank[state[ch]]) state[ch] = result[i];
      });
    }
    return state;
  }, [settled]);

  const resume = finished && hasOpenGame(pathname, storyPlaying);

  async function play() {
    // Önce sayfa değişir; yoksa ana sayfadaki tur bir an görünür.
    if (!resume) await navigate({ to: "/solo", search: { ilk: true } });
    closeTutorial();
  }

  function advance() {
    if (playing) {
      // Beklemek istemeyen dokununca tahmin hemen tamamlanır.
      setPressedKey(null);
      setRevealed(step.row + 1);
      setSettled(step.row + 1);
    } else if (finished) {
      void play();
    } else {
      setTyped(0);
      setStepIndex(stepIndex + 1);
    }
  }

  function replay() {
    setStepIndex(0);
    setTyped(0);
    setRevealed(0);
    setSettled(0);
    screen.current?.focus();
  }

  return (
    <DialogPrimitive.Content
      ref={screen}
      className="fixed inset-0 z-[80] overflow-y-auto bg-background text-foreground outline-none"
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        screen.current?.focus();
      }}
      // Arkadaki oyun sayfası klavyeyi window üzerinden dinler; tuşlar ona ulaşmasın.
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter" && e.target === e.currentTarget && !e.repeat) advance();
      }}
    >
      <PhotoScene scene="home" fullScreen />
      <ConfettiBurst show={finished} />
      <div
        className="game-fit mx-auto flex min-h-full max-w-2xl flex-col justify-center gap-2.5 px-3 py-2 sm:px-4 [@media(min-height:760px)]:gap-4 [@media(min-height:760px)]:py-4"
        style={
          {
            "--tile-size": "min(3.25rem, 5.3dvh, calc((100vw - 4rem) / 5 - 0.375rem))",
          } as CSSProperties
        }
      >
        <div className="flex items-center justify-between gap-3">
          <DialogPrimitive.Title className="text-lg font-bold sm:text-xl">
            Nasıl oynanır?
          </DialogPrimitive.Title>
          <button
            type="button"
            onClick={closeTutorial}
            className={`-mr-2 rounded-xl px-3 py-1.5 text-sm font-semibold text-[#D7D2E2] [text-shadow:0_1px_4px_rgb(0_0_0/0.85)] transition hover:text-white ${
              finished ? "invisible" : ""
            }`}
          >
            Eğitimi geç
          </button>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-lilac/40 bg-surface/80 px-3 py-2 [@media(min-height:760px)]:p-4">
          <img
            src="/avatars/buyucu.png"
            alt=""
            className="h-12 w-12 shrink-0 object-contain [@media(min-height:760px)]:h-16 [@media(min-height:760px)]:w-16"
            draggable={false}
          />
          {/* Sabit yükseklik: metin değişince tahta yerinden oynamasın. */}
          <DialogPrimitive.Description asChild>
            <div
              aria-live="polite"
              className="flex min-h-[4.75rem] min-w-0 flex-1 flex-col justify-center"
            >
              {playing ? (
                <p className="text-[15px] leading-snug max-[340px]:text-[13px]">{step.typing}</p>
              ) : (
                <>
                  <p className="text-lg font-extrabold leading-tight text-primary">{step.title}</p>
                  <p className="mt-1 text-[15px] leading-snug max-[340px]:text-[13px]">
                    {step.text}
                  </p>
                </>
              )}
            </div>
          </DialogPrimitive.Description>
        </div>

        <div className="flex flex-col items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: MAX_GUESSES }, (_, r) => {
            const guess = GUESSES[r];
            const isRevealed = r < revealed;
            const isTyping = playing && r === step.row && !isRevealed;
            return (
              <div key={r} className="flex gap-1.5">
                {Array.from({ length: WORD_LEN }, (_, i) => {
                  const shown = isRevealed || (isTyping && i < typed);
                  const result = guess?.result[i];
                  const explaining = !playing && r === step.row && step.focus;
                  return (
                    <TutorialTile
                      key={i}
                      index={i}
                      letter={shown ? guess.chars[i] : ""}
                      result={isRevealed ? result : undefined}
                      flipping={playing && r === step.row}
                      emphasis={
                        explaining ? (result === step.focus ? "strong" : "faded") : undefined
                      }
                    />
                  );
                })}
              </div>
            );
          })}
        </div>

        <GameKeyboard onKey={() => {}} keyState={keyState} demoKey={pressedKey} />

        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === stepIndex
                    ? "w-5 bg-primary"
                    : i < stepIndex
                      ? "w-1.5 bg-primary/50"
                      : "w-1.5 bg-white/20"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {finished && (
              <button
                type="button"
                onClick={replay}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/12 bg-surface px-3 text-sm font-semibold transition hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
                Tekrar izle
              </button>
            )}
            <button
              type="button"
              onClick={advance}
              className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-extrabold transition ${
                playing
                  ? "border border-white/12 bg-surface text-muted-foreground"
                  : "bg-primary text-primary-foreground hover:brightness-105"
              }`}
            >
              {playing ? "Hızlandır" : finished ? (resume ? "Oyuna dön" : "Oyna") : stepIndex === 0 ? "İzle" : "Devam"}
              {stepIndex === 0 ? <Play className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </DialogPrimitive.Content>
  );
}

function TutorialTile({
  index,
  letter,
  result,
  flipping,
  emphasis,
}: {
  index: number;
  letter: string;
  result?: LetterResult;
  flipping: boolean;
  emphasis?: "strong" | "faded";
}) {
  const delay = index * FLIP_STAGGER;
  const color = `var(--${result})`;
  // Boş karo, arkadaki manzaranın üstünde de seçilsin.
  const style = !result
    ? { backgroundColor: "rgb(24 20 30 / 0.62)" }
    : ({
        "--tile-bg": color,
        backgroundColor: color,
        borderColor: color,
        color: "#ffffff",
        // Kenarlık, karo yan döndüğü anda renklensin; yoksa rengi önceden ele verir.
        ...(flipping && {
          animationDelay: `${delay}ms`,
          transitionDelay: `${delay + FLIP_DURATION / 2}ms`,
        }),
      } as CSSProperties);
  return (
    <div
      className={`tile ${letter && !result ? "tile-filled" : ""} ${
        result && flipping ? "tile-reveal motion-reduce:[animation:none]" : ""
      } ${emphasis === "faded" ? "opacity-45" : ""} ${
        emphasis === "strong" ? "ring-2 ring-white ring-offset-2 ring-offset-background" : ""
      }`}
      style={style}
    >
      {letter}
    </div>
  );
}
