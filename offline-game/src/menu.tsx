import { Flame, GraduationCap, RotateCcw, UserRound, Wifi, type LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ModeArt, type ModeImage } from "@/components/mode-art";
import {
  MODE_ACCENTS,
  MODE_ACTION_CLASS,
  modeActionStyle,
  modeCardStyle,
  type ModeAccent,
} from "@/components/mode-card";
import { openTutorial } from "@/lib/tutorial";
import { ONLINE_URL, useOnline } from "./connection";

/** İnternetsiz oyunun giriş ekranı: iki mod ve çevrimiçine dönüş. */
export function OfflineMenu() {
  const online = useOnline();
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col gap-3.5 px-4 py-5">
      <div className="text-center [text-shadow:0_1px_6px_#18141E]">
        <h1 className="text-2xl font-extrabold text-white">İnternetsiz Oyna</h1>
        <p className="mt-1 text-sm text-[#E4DFEC]">
          İnternetsiz oyunlarda puan ve ödül kazanılmaz.
        </p>
      </div>

      <OfflineCard
        to="/solo"
        accent={MODE_ACCENTS.solo}
        icon={UserRound}
        art="solo"
        title="Tek Kişilik"
        desc="5, 6 veya 7 harf seç, istediğin kadar oyna."
        action="Oyna"
      />
      <OfflineCard
        to="/maraton"
        accent={MODE_ACCENTS.marathon}
        icon={Flame}
        art="marathon"
        title="Maraton"
        desc="Süreye karşı aşama aşama kelime çöz."
        action="Başla"
      />

      <button
        type="button"
        onClick={openTutorial}
        className="mx-auto inline-flex items-center gap-1.5 py-1 text-sm font-bold text-primary [text-shadow:0_1px_4px_#18141E]"
      >
        <GraduationCap className="h-4.5 w-4.5" />
        Nasıl oynanır?
      </button>

      <a
        href={ONLINE_URL}
        className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-extrabold transition hover:brightness-105 ${
          online
            ? "bg-primary text-primary-foreground"
            : "border border-white/12 bg-surface/90 text-foreground"
        }`}
      >
        {online ? <Wifi className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
        {online ? "Bağlantı geldi, çevrimiçine dön" : "Bağlantıyı tekrar dene"}
      </a>
    </main>
  );
}

function OfflineCard({
  to,
  accent,
  icon: Icon,
  art,
  title,
  desc,
  action,
}: {
  to: string;
  accent: ModeAccent;
  icon: LucideIcon;
  art: ModeImage;
  title: string;
  desc: string;
  action: string;
}) {
  return (
    <article
      className="mode-card relative flex items-center gap-3 overflow-hidden rounded-[24px] p-5"
      style={modeCardStyle(accent)}
    >
      <div className="min-w-0 flex-1">
        <h2 className="text-2xl font-extrabold leading-tight text-white [text-shadow:0_2px_6px_rgb(0_0_0/0.7)]">
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-snug text-[#F0ECF5] [text-shadow:0_1px_4px_rgb(0_0_0/0.85)]">
          {desc}
        </p>
        <Link to={to} className={`mt-3.5 ${MODE_ACTION_CLASS}`} style={modeActionStyle(accent)}>
          <Icon className="h-4 w-4" />
          {action}
        </Link>
      </div>
      <div className="w-32 shrink-0 min-[400px]:w-36">
        <ModeArt mode={art} />
      </div>
    </article>
  );
}
