/**
 * İnternetsiz maraton. Sitedeki `routes/maraton.tsx` dosyasından türetildi: görünüm, aşamalar
 * ve süreler aynıdır; oturum, altın, ödül ve liderlik kısımları yoktur, sunucuya hiçbir şey gitmez.
 */
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { Clock3, Flag, Flame, Play, RotateCcw, Trophy } from "lucide-react";
import {
  evaluateGuess,
  isAllCorrect,
  letters,
  trUpper,
  TR_LETTERS,
  type LetterResult,
} from "@/lib/game";
import { countCoachedGame } from "@/lib/coach";
import { playGameSound, playReveal } from "@/lib/game-sound";
import { marathonGoal, updateGuestMarathonBest } from "@/lib/next-goal";
import { getGuestMarathonWords, rememberGuestMarathonWord } from "@/lib/guest";
import { pickWord } from "@/lib/solo-words";
import { stageConfig } from "@/lib/marathon";
import { ConfettiBurst } from "@/components/confetti-burst";
import { CoachLine, CoachStart } from "@/components/guess-coach";
import { NextGoal } from "@/components/next-goal";
import { ModeIntro } from "@/components/mode-intro";
import { GameKeyboard } from "@/components/game-keyboard";

const MAX_GUESSES = 6;

type Row = { guess: string; result: LetterResult[] };
type Status = "idle" | "playing" | "won_stage" | "lost" | "timeout";

function formatTime(totalSeconds: number): string {
  const m = Math.floor(Math.max(0, totalSeconds) / 60);
  const s = Math.max(0, totalSeconds) % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function MarathonPage() {
  const [stage, setStage] = useState(1);
  const [passed, setPassed] = useState(0);
  const [target, setTarget] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [current, setCurrent] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [flipRow, setFlipRow] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(150);
  /** Bu koşudan önceki internetsiz rekor; koşu bitene kadar boştur. */
  const [previousBest, setPreviousBest] = useState<number | null>(null);

  const config = useMemo(() => stageConfig(stage), [stage]);
  const wordLen = config.length;
  const ended = status === "lost" || status === "timeout";

  useEffect(() => {
    if (status !== "playing") return;
    if (timeLeft <= 0) {
      setStatus("timeout");
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [status, timeLeft]);

  const timeLow = status === "playing" && timeLeft > 0 && timeLeft <= 15;
  useEffect(() => {
    if (timeLow) playGameSound("time-low");
  }, [timeLow]);

  function startStage(nextStage: number) {
    const cfg = stageConfig(nextStage);
    const word = pickWord(cfg.length, cfg.difficulty, getGuestMarathonWords());
    rememberGuestMarathonWord(word);
    setStage(nextStage);
    setTarget(word);
    setRows([]);
    setCurrent("");
    setFlipRow(null);
    setErr(null);
    setTimeLeft(cfg.seconds);
    setStatus("playing");
  }

  function startRun() {
    setPassed(0);
    setPreviousBest(null);
    startStage(1);
  }

  const isValidShape = useCallback(
    (w: string) => {
      const ls = letters(w);
      if (ls.length !== wordLen) return false;
      return ls.every((c) => TR_LETTERS.includes(c));
    },
    [wordLen],
  );

  useEffect(() => {
    if (status !== "lost" && status !== "timeout") return;
    playGameSound("lose");
    countCoachedGame();
    setPreviousBest(updateGuestMarathonBest(passed));
    // Koşu bitince aşama sayısı değişmez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const submitGuess = useCallback(() => {
    if (status !== "playing" || !target) return;
    const g = trUpper(current);
    if (!isValidShape(g)) {
      setErr(`${wordLen} harfli Türkçe bir kelime gir.`);
      playGameSound("invalid");
      return;
    }
    setErr(null);
    const result = evaluateGuess(g, target);
    const next = [...rows, { guess: g, result }];
    setRows(next);
    setFlipRow(next.length - 1);
    playReveal(result, 90);
    setCurrent("");

    if (isAllCorrect(result)) {
      const newPassed = passed + 1;
      setPassed(newPassed);
      setStatus("won_stage");
      playGameSound("stage-clear");
      return;
    }
    if (next.length >= MAX_GUESSES) {
      setStatus("lost");
    }
  }, [current, isValidShape, passed, rows, status, target, wordLen]);

  const onKey = useCallback(
    (k: string) => {
      if (status !== "playing") return;
      if (k === "ENTER") {
        submitGuess();
        return;
      }
      if (k === "BACK") {
        setCurrent((c) => letters(c).slice(0, -1).join(""));
        return;
      }
      setCurrent((c) => {
        const ls = letters(c);
        if (ls.length >= wordLen) return c;
        return c + k;
      });
    },
    [status, submitGuess, wordLen],
  );

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (status !== "playing") return;
      if (e.key === "Enter") onKey("ENTER");
      else if (e.key === "Backspace") onKey("BACK");
      else if (e.key.length === 1) {
        const up = trUpper(e.key);
        if (up.length === 1 && /[A-ZÇĞİÖŞÜ]/.test(up)) onKey(up);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onKey, status]);

  const keyState = useMemo(() => {
    const state: Record<string, LetterResult> = {};
    for (const row of rows) {
      const ls = letters(row.guess);
      ls.forEach((ch, i) => {
        const prev = state[ch];
        const cur = row.result[i];
        if (prev === "correct") return;
        if (prev === "present" && cur === "absent") return;
        state[ch] = cur;
      });
    }
    return state;
  }, [rows]);

  // Idle screen
  if (status === "idle") {
    return (
      <main className="min-h-full px-4 py-4 sm:py-8">
        <div className="mx-auto max-w-lg card-glass p-5 sm:p-8 text-center animate-fade-in">
          <div className="mx-auto mb-2 flex h-11 w-11 sm:mb-4 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-[#F5B027]/15 text-[#F5B027]">
            <Flame className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <h1 className="text-2xl font-extrabold sm:text-3xl text-white">Maraton</h1>
          <p className="mt-2 text-sm text-[#E4DFEC]">
            Süreye karşı aşama aşama kelime çöz. Her aşama biraz daha zorlaşır.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3 text-left">
            <InfoBox label="İlk 3 aşama" value="2.5 dk" />
            <InfoBox label="Sonraki aşamalar" value="2 dk" />
            <InfoBox label="Tahmin hakkı" value="6" />
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-4 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-[#CFC9D8] mb-2">İnternetsiz oyun</p>
            <ul className="space-y-1.5 text-sm text-[#D7D2E2]">
              <li>• Puan, altın ve ödül <span className="font-semibold text-white">kazanılmaz</span></li>
              <li>• Rekorun yalnızca <span className="font-semibold text-white">bu telefonda</span> saklanır</li>
            </ul>
          </div>

          <button
            onClick={startRun}
            className="mt-4 inline-flex w-full sm:mt-6 items-center justify-center gap-2 rounded-2xl bg-[#F5B027] px-6 py-3.5 text-sm font-extrabold text-[#18141E] hover:brightness-105 transition"
          >
            <Play className="h-4 w-4" />
            Maratona Başla
          </button>

          <Link to="/" className="mt-4 inline-block text-sm text-[#CFC9D8] hover:text-white">
            ← Ana sayfa
          </Link>
        </div>
        <MarathonIntro />
      </main>
    );
  }

  // End screen
  if (ended) {
    const reason = status === "timeout" ? "Süre doldu" : "Hakların bitti";
    return (
      <main className="min-h-full px-4 py-4 sm:py-8">
        <div className="mx-auto max-w-lg card-glass p-5 sm:p-8 text-center animate-fade-in">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/8 text-[#F5B027]">
            <Flag className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Maraton Bitti</h1>
          <p className="mt-1 text-sm text-[#E4DFEC]">{reason}</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/[0.04] border border-white/8 p-4">
              <div className="text-3xl font-extrabold text-white">{passed}</div>
              <div className="text-[11px] uppercase tracking-wider text-[#CFC9D8] mt-1">Geçilen aşama</div>
            </div>
            <div className="rounded-2xl bg-[#F5B027]/10 border border-[#F5B027]/20 p-4">
              <div className="flex items-center justify-center gap-1.5 text-3xl font-extrabold text-[#F5B027]">
                <Trophy className="h-6 w-6" />
                {Math.max(passed, previousBest ?? 0)}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-[#CFC9D8] mt-1">İnternetsiz rekorun</div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white/[0.03] border border-white/8 p-4 text-left space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#CFC9D8]">Doğru kelime</span>
              <span className="font-bold tracking-[0.2em] text-white">{target}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#CFC9D8]">Ulaşılan aşama</span>
              <span className="font-semibold text-white">{stage}. aşama ({config.length} harf)</span>
            </div>
          </div>

          {previousBest !== null && (
            <NextGoal
              text={marathonGoal(passed, previousBest)}
              className="mt-4"
            />
          )}

          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={startRun}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F5B027] px-6 py-3.5 text-sm font-extrabold text-[#18141E] hover:brightness-105 transition"
            >
              <RotateCcw className="h-4 w-4" />
              Tekrar Dene
            </button>
            <div className="flex items-center justify-center gap-4 text-sm">
              <Link to="/" className="text-[#CFC9D8] hover:text-white">
                Ana sayfa
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Playing / won_stage
  const showStageClear = status === "won_stage";

  return (
    <main className="h-full min-h-0 overflow-y-auto px-3 sm:px-4 py-2 sm:py-3 relative">
      <ConfettiBurst show={status === "won_stage"} />
      <div className="game-fit mx-auto max-w-2xl" style={{ "--cols": wordLen } as CSSProperties}>
        {/* Top bar */}
        <div className="mb-2 flex items-center justify-between gap-1 whitespace-nowrap min-[360px]:gap-1.5 sm:gap-3">
          <Link to="/" className="text-sm font-semibold text-[#D7D2E2] [text-shadow:0_1px_4px_#18141E] hover:text-white">← Çık</Link>
          <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-surface/90 border border-white/15 px-1.5 min-[360px]:px-2 sm:px-3 py-1.5 text-xs font-semibold text-white">
              <Trophy className="h-3.5 w-3.5 text-[#F5B027]" />
              Aşama {stage}
            </span>
          </div>
          <div className="flex items-center gap-1 min-[360px]:gap-1.5">
            <div className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-1.5 min-[360px]:px-2 sm:px-3 py-1.5 text-xs font-bold border ${timeLeft <= 15 ? "bg-[#3a1f28] border-[#7a3142] text-[#ffb0b0]" : "bg-surface/90 border-white/15 text-white"}`}>
              <Clock3 className="h-3.5 w-3.5" />
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>

        <div className="card-soft border-lilac/30! bg-background/90! p-2.5 sm:p-3">
          <div className="mb-2 flex items-center justify-between gap-3 text-[11px]">
            <p className="font-bold uppercase tracking-[0.16em] text-[#CBB7FF]">
              {config.length} harf • {config.difficulty}
            </p>
            <p className="text-[#9E98A8]">
              Geçilen <span className="ml-1 text-sm font-extrabold text-[#F5B027]">{passed}</span>
            </p>
          </div>

          {/* Grid */}
          <div className="relative flex flex-col items-center gap-1.5">
            {Array.from({ length: MAX_GUESSES }).map((_, rowIdx) => {
              const row = rows[rowIdx];
              const isCurrent = rowIdx === rows.length && status === "playing";
              const guess = row ? row.guess : "";
              const guessLetters = letters(guess).concat(Array(Math.max(0, wordLen - letters(guess).length)).fill(""));
              return (
                <div
                  key={rowIdx}
                  className="grid w-full justify-center gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${wordLen}, var(--tile-size))` }}
                >
                  {Array.from({ length: wordLen }).map((__, colIdx) => {
                    const ch = (isCurrent ? [...current][colIdx] : null) ?? guessLetters[colIdx] ?? "";
                    const res = row?.result[colIdx];
                    let cls = "tile-open bg-[#2f2a39] border border-white/10 text-white";
                    if (res === "correct") cls = "bg-[#538d4e] border-[#538d4e] text-white";
                    else if (res === "present") cls = "bg-[#b59f3b] border-[#b59f3b] text-white";
                    else if (res === "absent") cls = "bg-[#3a3a3c] border-[#3a3a3c] text-white";
                    else if (ch) cls = "tile-open border bg-[#3a3447] border-white/25 text-white";
                    const revealBg = res === "correct" ? "#538d4e" : res === "present" ? "#b59f3b" : "#3a3a3c";
                    return (
                      <div
                        key={colIdx}
                        data-tile={`${rowIdx}-${colIdx}`}
                        className={`flex aspect-square rounded-lg text-xl items-center justify-center font-extrabold uppercase transition ${cls} ${flipRow === rowIdx ? "tile-reveal" : ""}`}
                        style={
                          flipRow === rowIdx
                            ? ({ "--tile-bg": revealBg, animationDelay: `${colIdx * 90}ms` } as CSSProperties)
                            : undefined
                        }
                      >
                        {ch}
                      </div>
                    );
                  })}
                </div>
              );
            })}
            <CoachStart
              visible={status === "playing" && !rows.length && !current}
              length={wordLen}
              target={target}
              onStart={setCurrent}
            />
          </div>

          {err && (
            <p className="mt-3 text-center text-xs text-[#ffb0b0]">{err}</p>
          )}

          {showStageClear && (
            <div className="mt-4 rounded-2xl border border-[#7ED7A6]/25 bg-[#1f3a30] p-4 text-center">
              <p className="text-sm font-bold text-[#A7E8C5]">Aşama {stage} tamamlandı!</p>
              <p className="mt-1 text-xs text-[#cfe8dc]">Sonraki: {stageConfig(stage + 1).length} harf • {stageConfig(stage + 1).difficulty} • {formatTime(stageConfig(stage + 1).seconds)}</p>
              <button
                onClick={() => startStage(stage + 1)}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#7ED7A6] px-5 py-2.5 text-sm font-extrabold text-[#18141E] hover:brightness-105 transition"
              >
                Sonraki Aşama
              </button>
            </div>
          )}

          {/* Keyboard */}
          {!showStageClear && (
            <div className="mt-2">
              <CoachLine
                rows={rows}
                ready={letters(current).length === wordLen}
                className="mb-2"
              />
              <GameKeyboard onKey={onKey} keyState={keyState} />
            </div>
          )}
        </div>

        <p className="mt-2 text-center text-[11px] text-[#D7D2E2] [text-shadow:0_1px_4px_#18141E] [@media(max-height:660px)]:hidden">
          İnternetsiz oyunda puan ve ödül kazanılmaz.
        </p>
      </div>
    </main>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/8 p-2.5 sm:p-3">
      <div className="text-lg font-extrabold text-white">{value}</div>
      <div className="mt-1 text-[11px] text-[#CFC9D8] leading-snug">{label}</div>
    </div>
  );
}

function MarathonIntro() {
  return (
    <ModeIntro title="Süreye karşı kelime yarışı">
      <p>
        Maraton&apos;da kelimeleri arka arkaya çözersin. Her aşamada 6 tahmin hakkın ve sınırlı süren
        var. Kelimeyi bulunca sonraki aşamaya geçer, ilerledikçe daha uzun ve zor kelimelerle
        karşılaşırsın.
      </p>
    </ModeIntro>
  );
}
