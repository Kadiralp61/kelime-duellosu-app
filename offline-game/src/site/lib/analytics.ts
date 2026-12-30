/** Google Analytics'e giden oyun olayları. Ad, e-posta, kelime veya oda kodu gönderilmez. */
type EventParams = {
  game_finish: { mode: "daily" | "story" | "solo" | "duel"; won: boolean };
  /** Maraton kazanılmaz; koşu bitince geçilen aşama sayısı gider. */
  marathon_finish: { stages: number };
  sign_up: Record<string, never>;
  login: Record<string, never>;
  share: { place: "daily" };
  duel_create: { kind: "code" | "friend" | "random" };
  duel_reaction: { reaction: string };
  duel_join: { kind: "code" | "friend" };
  wheel_spin: Record<string, never>;
  quest_claim: { quest: string };
  badge_claim: { badge: string };
  friend_add: Record<string, never>;
  shop_buy: { item: string };
};

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Record<string, unknown>) => void;
  }
}

export function track<Name extends keyof EventParams>(
  name: Name,
  ...params: EventParams[Name] extends Record<string, never> ? [] : [EventParams[Name]]
): void {
  window.gtag?.("event", name, params[0]);
}
