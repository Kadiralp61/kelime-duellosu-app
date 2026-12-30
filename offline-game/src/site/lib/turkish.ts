const UNITS = ["", "e", "ye", "e", "e", "e", "ya", "ye", "e", "a"];
const TENS = ["", "a", "ye", "a", "a", "ye", "a", "e", "e", "a"];

/** Sayının yönelme ekiyle yazılışı: 8 -> "8'e", 6 -> "6'ya", 20 -> "20'ye". */
export function toDative(n: number): string {
  const suffix = UNITS[n % 10] || TENS[Math.floor(n / 10) % 10] || "e";
  return `${n}'${suffix}`;
}
