import { playGlassCrack } from "./ui-sound";

/**
 * İpucu ampulünün butondan çıkıp dönerek harf kutusuna uçması ve orada
 * kırılması. Kutular `data-tile="satır-sütun"` ile işaretlenir.
 */
const FLIGHT_MS = 850;
const SHAKE_MS = 220;
/** Cam kürenin genişliği; duy bunun altına taşar. */
const BULB_SIZE = 40;
const LANDED_SCALE = 1.1;
const TURNS = 5;
const SPLINTERS = 14;
const SPLINTER_COLORS = ["#F5B027", "#FFD36A", "#FFF3CF"];

function center(el: Element): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export function findTile(row: number, col: number): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-tile="${row}-${col}"]`);
}

/** Süre boyunca her karede `draw(0..1)` çağırır; `draw` false dönerse durur. */
function animateFrames(duration: number, draw: (t: number) => boolean): Promise<boolean> {
  return new Promise((resolve) => {
    let start: number | null = null;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      if (!draw(t)) resolve(false);
      else if (t < 1) requestAnimationFrame(step);
      else resolve(true);
    };
    requestAnimationFrame(step);
  });
}

/** Ampulün cam küresini kaplayan kırık parçaları ve duy (çizimin % koordinatları). */
const FRAGMENTS: Array<Array<[number, number]>> = [
  [
    [50, 30],
    [0, 24],
    [0, 0],
    [34, 0],
  ],
  [
    [50, 30],
    [34, 0],
    [72, 0],
  ],
  [
    [50, 30],
    [72, 0],
    [100, 0],
    [100, 22],
  ],
  [
    [50, 30],
    [100, 22],
    [100, 44],
    [82, 52],
  ],
  [
    [50, 30],
    [82, 52],
    [74, 72],
    [54, 72],
  ],
  [
    [50, 30],
    [54, 72],
    [26, 72],
    [20, 54],
  ],
  [
    [50, 30],
    [20, 54],
    [0, 46],
    [0, 24],
  ],
  [
    [26, 72],
    [74, 72],
    [74, 100],
    [26, 100],
  ],
];

/** Fırlayıp yer çekimiyle aşağı düşen bir parçanın kareleri. */
function fallFrames(vx: number, vy: number, gravity: number, spin: number): Keyframe[] {
  const steps = 16;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return {
      transform: `translate(${vx * t}px,${vy * t + gravity * t * t}px) rotate(${spin * t}deg)`,
      opacity: t < 0.6 ? 1 : (1 - t) / 0.4,
    };
  });
}

/** Ampulü bulunduğu yerde parçalar; cam kırıkları ve duy aşağı düşer. */
function shatter(face: SVGElement, x: number, y: number, tile: HTMLElement): void {
  const layer = document.createElement("div");
  layer.dataset.hintShards = "";
  layer.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:0;height:0;z-index:120;pointer-events:none`;
  document.body.append(layer);
  const animations: Animation[] = [];

  const flash = document.createElement("div");
  flash.style.cssText =
    "position:absolute;left:-56px;top:-56px;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle,rgba(255,250,225,.95) 0%,rgba(245,176,39,.6) 35%,transparent 70%)";
  layer.append(flash);
  animations.push(
    flash.animate(
      [
        { transform: "scale(0.3)", opacity: 1 },
        { transform: "scale(1.5)", opacity: 0 },
      ],
      { duration: 380, easing: "ease-out", fill: "forwards" },
    ),
  );

  const width = BULB_SIZE * LANDED_SCALE;
  const height = width * 1.5;
  FRAGMENTS.forEach((points, i) => {
    const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length;
    const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length;
    const base = i === FRAGMENTS.length - 1;
    const piece = face.cloneNode(true) as SVGElement;
    piece.style.cssText = `position:absolute;left:${-width / 2}px;top:${-width / 2}px;width:${width}px;height:${height}px;clip-path:polygon(${points.map((p) => `${p[0]}% ${p[1]}%`).join(",")});transform-origin:${cx}% ${cy}%`;
    layer.append(piece);
    animations.push(
      piece.animate(
        base
          ? fallFrames(10, -30, 330, 110)
          : fallFrames(
              (cx - 50) * 1.7 + (Math.random() - 0.5) * 24,
              (cy - 45) * 1.5 - 50,
              290 + Math.random() * 80,
              (cx < 50 ? -1 : 1) * (120 + Math.random() * 220),
            ),
        { duration: 1000 + Math.random() * 200, fill: "forwards" },
      ),
    );
  });

  for (let i = 0; i < SPLINTERS; i++) {
    const size = 3 + Math.random() * 5;
    const splinter = document.createElement("div");
    splinter.style.cssText = `position:absolute;left:${-size / 2}px;top:${-size / 2}px;width:${size}px;height:${size}px;background:${SPLINTER_COLORS[i % SPLINTER_COLORS.length]};clip-path:polygon(50% 0,100% 80%,10% 100%)`;
    layer.append(splinter);
    animations.push(
      splinter.animate(
        fallFrames(
          (Math.random() - 0.5) * 150,
          -40 - Math.random() * 90,
          240 + Math.random() * 140,
          (Math.random() - 0.5) * 900,
        ),
        { duration: 800 + Math.random() * 350, fill: "forwards" },
      ),
    );
  }

  tile.animate(
    [0, -3, 3, -2, 2, 0].map((v) => ({ transform: `translateX(${v}px)` })),
    { duration: 220 },
  );
  void Promise.allSettled(animations.map((a) => a.finished)).then(() => layer.remove());
}

/** Uçan ampulün ardında bıraktığı küçük ışık tanesi. */
function dropSpark(x: number, y: number): void {
  const spark = document.createElement("div");
  const size = 2 + Math.random() * 3;
  spark.style.cssText = `position:fixed;left:${x + (Math.random() - 0.5) * BULB_SIZE * 1.4}px;top:${y + (Math.random() - 0.5) * BULB_SIZE * 1.4}px;width:${size}px;height:${size}px;border-radius:50%;background:#FFE3A6;box-shadow:0 0 6px #F5B027;z-index:119;pointer-events:none`;
  document.body.append(spark);
  spark.animate(
    [
      { transform: "translateY(0) scale(1)", opacity: 1 },
      { transform: "translateY(14px) scale(0.2)", opacity: 0 },
    ],
    { duration: 520, easing: "ease-out" },
  ).onfinish = () => spark.remove();
}

/**
 * Ampulü `button` içindeki çizimi kopyalayarak uçurur ve kutuda kırar. Harf
 * açılabilecek ana gelindiğinde biter. Konum her karede yeniden ölçülür;
 * kaydırma veya boyut değişimi hedefi şaşırtmaz.
 */
export async function flyBulbToTile(button: HTMLElement, row: number, col: number): Promise<void> {
  const icon = button.querySelector("svg");
  const tile = findTile(row, col);
  if (!icon || !tile) return;
  tile.scrollIntoView({ block: "nearest" });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    playGlassCrack();
    return;
  }

  const bulb = document.createElement("div");
  bulb.dataset.hintBulb = "";
  bulb.style.cssText = `position:fixed;left:0;top:0;width:${BULB_SIZE}px;height:${BULB_SIZE}px;z-index:120;pointer-events:none;filter:drop-shadow(0 0 5px rgba(255,214,110,.9)) drop-shadow(0 0 14px rgba(245,176,39,.75))`;
  const face = icon.cloneNode(true) as SVGElement;
  face.setAttribute("class", "");
  face.style.cssText = "display:block;width:100%;height:150%";
  bulb.append(face);
  document.body.append(bulb);

  const start = center(button);
  let last = start;
  let nextSpark = 0;
  const place = (x: number, y: number, scale: number) => {
    bulb.style.transform = `translate(${x - BULB_SIZE / 2}px,${y - BULB_SIZE / 2}px) scale(${scale})`;
  };
  place(start.x, start.y, 0.5);

  try {
    const arrived = await animateFrames(FLIGHT_MS, (t) => {
      if (!tile.isConnected) return false;
      const end = center(tile);
      const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      const u = 1 - e;
      // Butondan yana açılan hafif bir yay.
      const bendX = (start.x + end.x) / 2 - 50;
      const bendY = Math.min(start.y, end.y) + Math.abs(end.y - start.y) * 0.25;
      last = {
        x: u * u * start.x + 2 * u * e * bendX + e * e * end.x,
        y: u * u * start.y + 2 * u * e * bendY + e * e * end.y,
      };
      place(
        last.x,
        last.y,
        0.5 + (LANDED_SCALE - 0.5) * Math.sin((Math.PI * Math.min(1, t * 1.3)) / 2),
      );
      // Cam küre yandan bakınca da yuvarlaktır; dönerken incelip çizgiye dönüşmez.
      const turn = Math.cos(e * Math.PI * 2 * TURNS);
      face.style.transform = `scaleX(${(turn < 0 ? -1 : 1) * (0.5 + 0.5 * Math.abs(turn))})`;
      if (t >= nextSpark) {
        dropSpark(last.x, last.y);
        nextSpark = t + 0.05;
      }
      return true;
    });
    if (!arrived) return;

    face.style.transform = "";
    face.querySelector("[data-bulb-cracks]")?.setAttribute("opacity", "1");
    await animateFrames(SHAKE_MS, (t) => {
      if (!tile.isConnected) return false;
      last = center(tile);
      place(last.x + Math.sin(t * Math.PI * 6) * 3, last.y, LANDED_SCALE);
      return true;
    });
    if (!tile.isConnected) return;
    playGlassCrack();
    shatter(face, last.x, last.y, tile);
  } finally {
    bulb.remove();
  }
}
