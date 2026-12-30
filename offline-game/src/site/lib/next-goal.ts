import { MAX_REWARDED_STAGES } from "./marathon";
import {
  countRealmStars,
  getRealmForStage,
  REALM_GATE_STARS,
  REALMS,
  type StoryStageProgress,
} from "./story";
import type { DailyStats } from "./daily";
import { toDative } from "./turkish";

const STREAK_GOALS = [3, 7, 14, 30, 50, 100, 200, 365];
/** Hedef bundan uzaktaysa "az kaldı" denmez. */
const NEAR_DAYS = 3;
const NEAR_STAGES = 3;
const NEAR_STARS = 6;

/** `best`, bu koşudan önceki rekordur. */
export function marathonGoal(passed: number, best: number): string | null {
  if (passed > best) return `Yeni rekorun: ${passed} aşama!`;
  if (best === 0) return "Bir aşama geç, ilk rekorun olsun.";
  // Kayıtlar bu aşamada durur, rekor daha fazla büyümez.
  if (best >= MAX_REWARDED_STAGES && passed === best) return "En yüksek rekora yine ulaştın!";
  if (passed === best) return "Rekorunu yakaladın, geçmek için 1 aşama daha!";
  const left = best - passed;
  return left <= NEAR_STAGES ? `Rekoruna ${left} aşama kaldı!` : `Rekorun: ${best} aşama`;
}

export function streakGoal({ currentStreak, maxStreak }: DailyStats): string | null {
  if (currentStreak === 0) return null;
  const toBest = maxStreak - currentStreak;
  if (toBest > 0 && toBest <= NEAR_DAYS) return `En iyi serine ${toBest} gün kaldı!`;
  const goal = STREAK_GOALS.find((days) => days > currentStreak);
  if (!goal || goal - currentStreak > NEAR_DAYS) return null;
  return `${goal} günlük seriye ${goal - currentStreak} gün kaldı!`;
}

/** Oynanan bölümün diyarında, sonraki diyarın kapısı için eksik yıldızlar. */
export function realmGoal(stage: number, stars: Record<string, StoryStageProgress>): string | null {
  const next = REALMS[getRealmForStage(stage).index];
  if (!next) return null;
  const left = REALM_GATE_STARS - countRealmStars(stars, next.index - 1);
  return left > 0 && left <= NEAR_STARS ? `${next.name} kapısına ${left} yıldız kaldı!` : null;
}

export function levelGoal(level: number, xpLeft: number): string {
  return `Seviye ${toDative(level)} ${xpLeft} XP`;
}

const GUEST_BEST_KEY = "kd_marathon_best";

/** Misafirin rekorunu günceller ve bu koşudan önceki rekoru döndürür. */
export function updateGuestMarathonBest(passed: number): number {
  try {
    const best = Number(localStorage.getItem(GUEST_BEST_KEY) ?? 0) || 0;
    if (passed > best) localStorage.setItem(GUEST_BEST_KEY, String(passed));
    return best;
  } catch {
    return 0;
  }
}
