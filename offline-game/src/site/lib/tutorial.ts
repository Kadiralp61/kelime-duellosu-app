import { useSyncExternalStore } from "react";

const TUTORIAL_KEY = "kelimeris:tutorial-done";
/** Ana sayfa turunu bitirmiş kişi siteyi zaten tanıyor; ona eğitim kendiliğinden açılmaz. */
export const HOME_TOUR_KEY = "wizard_onboarding_done";

let open = false;
/** Depolama yazılamasa bile eğitim aynı ziyarette ikinci kez açılmasın. */
let doneThisVisit = false;
const listeners = new Set<() => void>();

function setOpen(value: boolean) {
  if (open === value) return;
  open = value;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openTutorial() {
  setOpen(true);
}

/** Eğitim bitince de geçilince de çağrılır; bir daha kendiliğinden açılmaz. */
export function closeTutorial() {
  doneThisVisit = true;
  try {
    localStorage.setItem(TUTORIAL_KEY, "true");
  } catch {
    // Depolama kapalıysa eğitim yalnızca bu ziyaret için tamamlanmış sayılır.
  }
  setOpen(false);
}

export function isTutorialDone(): boolean {
  if (doneThisVisit) return true;
  try {
    return (
      localStorage.getItem(TUTORIAL_KEY) === "true" ||
      localStorage.getItem(HOME_TOUR_KEY) === "true"
    );
  } catch {
    return true; // Hatırlayamayacaksak her sayfada açıp rahatsız etme.
  }
}

export function useTutorialOpen() {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}
