/** Misafir oyuncular için cihaz anahtarı (günlük mod istatistikleri). */
const GUEST_KEY = "kd_guest_key";

/** Misafir oyunları en son bu hesap için taşındı (kullanıcı kimliği). */
const GUEST_CLAIMED_KEY = "kd_guest_claimed";

/** Misafirin maratonda gördüğü kelimeler (en yeniden eskiye). */
const MARATHON_SEEN_KEY = "kd_marathon_seen";
const MARATHON_SEEN_LIMIT = 3000;

export function getGuestMarathonWords(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(MARATHON_SEEN_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((w): w is string => typeof w === "string") : [];
  } catch {
    return [];
  }
}

export function rememberGuestMarathonWord(word: string): void {
  try {
    const next = [word, ...getGuestMarathonWords()].slice(0, MARATHON_SEEN_LIMIT);
    window.localStorage.setItem(MARATHON_SEEN_KEY, JSON.stringify(next));
  } catch {
    // Depolama kapalıysa oyun hatırlamadan sürer.
  }
}

export function getGuestKey(): string {
  if (typeof window === "undefined") return "";
  let value = window.localStorage.getItem(GUEST_KEY);
  if (!value) {
    value =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(GUEST_KEY, value);
  }
  return value;
}

/** Bu hesaba taşınması denenmemiş misafir anahtarı; yoksa `null`. */
export function guestKeyToClaim(userId: string): string | null {
  try {
    if (window.localStorage.getItem(GUEST_CLAIMED_KEY) === userId) return null;
    return window.localStorage.getItem(GUEST_KEY);
  } catch {
    return null;
  }
}

/** Misafir yeni oyun oynadı; sonraki girişte taşıma yeniden denenir. */
export function markGuestPlayed(): void {
  try {
    window.localStorage.removeItem(GUEST_CLAIMED_KEY);
  } catch {
    // Depolama kapalıysa işaret zaten yoktur.
  }
}

export function markGuestClaimed(userId: string): void {
  try {
    window.localStorage.setItem(GUEST_CLAIMED_KEY, userId);
  } catch {
    // Depolama kapalıysa sonraki açılışta yeniden sorulur; sunucu ikinci kez taşımaz.
  }
}
