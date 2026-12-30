// Sitenin (kelime-duellosu-wordle) oyun dosyalarını değiştirmeden buraya kopyalar.
// Kullanım: npm run sync -- ../../kelime-duellosu-wordle
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const site = process.argv[2];
if (!site) {
  console.error("Site deposunun yolunu ver: npm run sync -- ../../kelime-duellosu-wordle");
  process.exit(1);
}

const SOURCES = [
  ...["confetti-burst", "game-keyboard", "glass-bulb", "guess-coach", "hint-button", "mode-art",
    "mode-card", "mode-intro", "next-goal", "photo-scene", "tutorial"].map((f) => `components/${f}.tsx`),
  ...["analytics", "coach", "daily", "game", "game-chrome", "game-sound", "guest", "hint", "hint-flight",
    "marathon", "messages", "next-goal", "solo-words", "story", "turkish", "tutorial", "ui-sound", "xp",
  ].map((f) => `lib/${f}.ts`),
  "config/brand.ts",
  "hooks/use-ui-sound.ts",
  "routes/solo.tsx",
  "styles.css",
];

const IMAGES = [
  "avatars/buyucu.png",
  "home/saray-1443.webp", "home/saray-2886.webp", "home/saray-dikey.webp",
  "kristal.webp",
  "logo-amblem.webp",
  "marathon/salon-1479.webp", "marathon/salon-2958.webp", "marathon/salon-dikey.webp",
  "modes/maraton.avif", "modes/maraton.webp", "modes/tek-kisilik.avif", "modes/tek-kisilik.webp",
  "solo/kutuphane-1476.webp", "solo/kutuphane-2952.webp", "solo/kutuphane-dikey.webp",
];

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function copyAll(files, from, to) {
  rmSync(to, { recursive: true, force: true });
  for (const file of files) {
    mkdirSync(dirname(join(to, file)), { recursive: true });
    cpSync(join(from, file), join(to, file));
  }
}

copyAll(SOURCES, join(site, "src"), join(root, "src/site"));
copyAll(IMAGES, join(site, "public"), join(root, "public"));

const commit = execFileSync("git", ["-C", site, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
writeFileSync(join(root, "src/site/SURUM.txt"), `kelime-duellosu-wordle ${commit}\n`);
console.log(`Kopyalandı: ${commit}`);
