import { Target } from "lucide-react";
import { levelGoal } from "@/lib/next-goal";
import { levelProgress } from "@/lib/xp";

/** Oyun sonunda sıradaki hedef: moda özel bir "az kaldı" yazısı ve seviye çubuğu. */
export function NextGoal({
  text,
  totalXp,
  className = "",
}: {
  text?: string | null;
  /** Oyuncunun yeni XP'si; misafirde ve bilinmiyorsa boştur. */
  totalXp?: number | null;
  className?: string;
}) {
  if (!text && totalXp == null) return null;
  const level = totalXp == null ? null : levelProgress(totalXp);
  return (
    <div
      className={`space-y-2 rounded-xl border border-lilac/35 bg-lilac/12 px-3 py-2.5 text-sm font-bold text-foreground ${className}`}
    >
      {text && (
        <p className="flex items-center justify-center gap-1.5">
          <Target className="h-4 w-4 shrink-0 text-primary" />
          {text}
        </p>
      )}
      {level && (
        <div>
          <p className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-muted-foreground">Seviye {level.level}</span>
            <span>
              {levelGoal(level.level + 1, level.xpForNextLevel - level.xpIntoLevel)} kaldı
            </span>
          </p>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-linear-to-r from-lilac to-primary"
              style={{ width: `${Math.round(level.progress * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
