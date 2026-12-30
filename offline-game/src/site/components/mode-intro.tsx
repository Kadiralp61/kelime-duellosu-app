import type { ReactNode } from "react";

/**
 * Oyun sayfalarındaki kısa tanıtım yazısı. Oyuncunun ilk ekranını bozmayan bir yerde durur
 * (Günlük Mod'da klavyenin altı, Kraliyet Yolculuğu'nda haritanın üstü) ve arama motorları
 * görebilsin diye yükleme ekranında da basılır.
 */
export function ModeIntro({
  title,
  as: Heading = "h2",
  children,
}: {
  title: string;
  as?: "h1" | "h2";
  children: ReactNode;
}) {
  return (
    <section className="mx-auto my-6 w-[calc(100%-2rem)] max-w-xl space-y-2.5 rounded-2xl border border-white/10 bg-background/90 p-5 text-sm leading-relaxed text-[#CFC9D8]">
      <Heading className="text-lg font-bold text-white">{title}</Heading>
      {children}
    </section>
  );
}
