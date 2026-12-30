import { useEffect } from "react";

import { playUiSound, primeSound } from "@/lib/ui-sound";

const INTERACTIVE_SELECTOR = [
  "button",
  "a[href]",
  "summary",
  '[role="button"]',
  '[role="tab"]',
  '[role="switch"]',
].join(", ");

function getInteractiveElement(target: EventTarget | null): Element | null {
  if (!(target instanceof Element)) return null;

  const element = target.closest(INTERACTIVE_SELECTOR);
  if (!element) return null;
  if (element.closest("[data-no-ui-sound]")) return null;
  if (element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true") {
    return null;
  }
  return element;
}

/** `data-ui-sound` taşıyan tuşlar (ENTER, Sil) kendi sesini çıkarır. */
function playFor(element: Element): void {
  const kind = element.getAttribute("data-ui-sound");
  playUiSound(kind === "enter" || kind === "delete" ? kind : "tap");
}

/** Sayfadaki tüm buton/bağlantı etkileşimlerine hafif bir ses efekti ekler. */
export function useUiSound(): void {
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      // Sağ tık ve orta tık gibi birincil olmayan tıklamalarda ses çıkartma.
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const element = getInteractiveElement(event.target);
      if (element) playFor(element);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      // Fiziksel klavyeyle oynayanda da oyun sesleri çalabilsin.
      primeSound();
      if (event.key !== "Enter" && event.key !== " ") return;
      if (event.repeat) return;
      const element = getInteractiveElement(event.target);
      if (element) playFor(element);
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("keydown", handleKeyDown, { passive: true });
    // Dokunmatikte tarayıcı sese parmak kalkınca izin verir; boşluğa dokunuş da sayılır.
    window.addEventListener("click", primeSound, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", primeSound);
    };
  }, []);
}
