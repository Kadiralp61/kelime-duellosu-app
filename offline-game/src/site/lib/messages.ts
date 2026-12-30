/**
 * Sunucu ve istemci tarafından paylaşılan kullanıcı dostu hata mesajları.
 * Sunucu yalnızca hata KODUNU fırlatır; istemci burada Türkçeye çevirir.
 */
export const ROOM_ERRORS: Record<string, string> = {
  AUTH_REQUIRED: "Bu işlem için giriş yapmalısın.",
  RATE_LIMITED: "Çok hızlı işlem yapıyorsun, birkaç saniye bekle.",
  UNKNOWN: "İşlem tamamlanamadı. Lütfen tekrar dene.",
  ROOM_NOT_FOUND: "Oda bulunamadı. Kodu kontrol et.",
  ROOM_FULL: "Bu oda dolu.",
  NOT_MEMBER: "Bu odada oyuncu değilsin.",
  WORD_PHASE_OVER: "Kelime seçim aşaması bitti.",
  WORD_ALREADY_SET: "Kelimeni zaten kilitledin.",
  GAME_NOT_ACTIVE: "Oyun şu anda aktif değil.",
  GAME_NOT_FINISHED: "Oyun henüz bitmedi.",
  NOT_YOUR_TURN: "Sıra sende değil.",
  TURN_EXPIRED: "Süren doldu. Sıra rakibe geçiyor.",
  NO_GUESSES_LEFT: "Tahmin hakkın kalmadı.",
  OPPONENT_WORD_MISSING: "Rakibin kelimesi henüz hazır değil.",
  OPPONENT_LEFT: "Rakip odadan ayrıldı.",
  DAILY_DONE: "Bugünkü hakkını zaten kullandın.",
  DAILY_TARGET_MISMATCH: "Günün kelimesi değişti. Sayfayı yenile.",
  INSUFFICIENT_GOLD: "Yeterli altının yok.",
  REWARD_NOT_FOUND: "Ödül bulunamadı.",
  ALREADY_OWNED: "Buna zaten sahipsin.",
  INVALID_AVATAR: "Geçersiz avatar.",
  AVATAR_LEVEL_LOCKED: "Bu avatar için seviyen henüz yetmiyor.",
  AVATAR_LOCKED: "Bu avatarı önce mağazadan açmalısın.",
  AVATAR_FREE: "Bu avatar zaten ücretsiz.",
  GUEST_KEY_REQUIRED: "Cihaz anahtarı oluşturulamadı. Sayfayı yenile.",
  INVALID_WORD: "Geçerli 5 harfli bir Türkçe kelime gir.",
  NOT_IN_DICTIONARY: "Bu kelime Türkçe sözlükte yok.",
  INVALID_NAME: "Bu ad kullanılamıyor. Lütfen başka bir ad seç.",
  ACCOUNT_SUSPENDED: "Hesabın askıya alındı. Bu işlemi yapamazsın.",
  JOIN_DENIED: "Bu odaya katılamazsın.",
  REMATCH_DENIED: "Bu odada yeni maç başlatılamıyor.",
  ALREADY_REPORTED: "Bu oyuncuyu bugün zaten bildirdin.",
  PLAYER_NOT_FOUND: "Oyuncu bulunamadı.",
  NOT_WAITING: "Şu anda sıra sende değil.",
  NOT_EXPIRED: "Süre henüz dolmadı.",
  SESSION_NOT_FOUND: "Oyun oturumu bulunamadı. Yeniden başlat.",
  SESSION_DONE: "Bu oyun zaten bitti. Yeniden başlat.",
  TIME_UP: "Süre doldu.",
  STAGE_LOCKED: "Bu bölüm henüz kilitli.",
  REALM_GATE_LOCKED: "Önceki diyardan yeterli yıldız toplamalısın.",
  QUEST_NOT_DONE: "Bu görev henüz tamamlanmadı.",
  QUEST_CLAIMED: "Bu görevin ödülünü zaten aldın.",
  BADGE_NOT_EARNED: "Bu başarımı henüz kazanmadın.",
  INVALID_THEME: "Geçersiz görünüm.",
  THEME_LOCKED: "Bu görünümü önce mağazadan açmalısın.",
  INVALID_ITEM: "Geçersiz ürün.",
  ITEM_LOCKED: "Bunu önce mağazadan açmalısın.",
  FRIEND_SELF: "Kendi kodunu ekleyemezsin.",
  FRIEND_DENIED: "Bu oyuncu eklenemiyor.",
  FRIEND_LIMIT: "Arkadaş listen dolu.",
  NOT_FRIENDS: "Bu oyuncu arkadaş listende değil.",
  ROOM_CREATE_FAILED: "Oda oluşturulamadı. Tekrar dene.",
};

/** Hata mesajının içinden bilinen kodu bulur. */
export function errorCode(error: unknown): string | null {
  const raw = error instanceof Error ? error.message : String(error ?? "");
  for (const code of Object.keys(ROOM_ERRORS)) {
    if (raw === code || raw.includes(code)) return code;
  }
  return null;
}

/** Hata nesnesini kullanıcıya gösterilecek Türkçe metne çevirir. */
export function describeError(
  error: unknown,
  fallback = "Bir şeyler ters gitti. Tekrar dene.",
): string {
  const code = errorCode(error);
  if (code) return ROOM_ERRORS[code];
  if (
    error instanceof Error &&
    error.message &&
    !/unhandled|HTTPError|fetch/i.test(error.message)
  ) {
    return error.message;
  }
  return fallback;
}

const AUTH_ERROR_PATTERNS: Array<[RegExp, string]> = [
  [
    /captcha/i,
    "Bot doğrulaması tamamlanamadı. Formdaki kutuyu işaretle; kutu görünmüyorsa reklam engelleyicini kapatıp sayfayı yenile.",
  ],
  [/invalid login credentials/i, "E-posta veya şifre hatalı."],
  [/email not confirmed/i, "Önce e-postandaki doğrulama bağlantısına tıkla."],
  [/user already registered/i, "Bu e-posta adresine ait bir hesap zaten var. Lütfen giriş yap."],
  [/different from the old password/i, "Yeni şifren eskisinden farklı olmalı."],
  [/password should be at least/i, "Şifre en az 6 karakter olmalı."],
  [/unable to validate email|invalid email/i, "Geçerli bir e-posta adresi gir."],
  [
    /rate limit|too many requests|over_email_send_rate_limit/i,
    "Çok fazla deneme yapıldı. Biraz sonra tekrar dene.",
  ],
  [/signups not allowed|signup is disabled/i, "Yeni kayıtlar şu anda kapalı."],
];

/** Supabase Auth hatalarını Türkçeleştirir. */
export function describeAuthError(
  error: unknown,
  fallback = "İşlem tamamlanamadı. Tekrar dene.",
): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  for (const [pattern, text] of AUTH_ERROR_PATTERNS) {
    if (pattern.test(message)) return text;
  }
  return describeError(error, fallback);
}
