// Düello sözlükleri internetsiz pakete alınmaz (vite.config.ts'teki `external`).
declare module "*/tr-words" {
  export const TR_WORDS_5: Set<string>;
}
declare module "*/tr-guesses" {
  export const TR_GUESSES_5: Set<string>;
}
