import { useSyncExternalStore } from "react";

/** Uygulama bu adrese gidişi yakalar ve çevrimiçi oyunu açmayı dener (OfflineGameScreen.kt). */
export const ONLINE_URL = "https://kelimeris.com/";

function subscribe(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

/** Bağlantı durumunu uygulama bildirir (WebView.setNetworkAvailable). */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine);
}
