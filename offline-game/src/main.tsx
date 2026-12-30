import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { useRouterState } from "@tanstack/react-router";
import { PhotoScene } from "@/components/photo-scene";
import { Tutorial } from "@/components/tutorial";
import { useUiSound } from "@/hooks/use-ui-sound";
import { closeTutorial } from "@/lib/tutorial";
import { Route as SoloRoute } from "@/routes/solo";
import { OfflineHeader } from "./header";
import { MarathonPage } from "./marathon";
import { OfflineMenu } from "./menu";
import "./fonts.css";
import "@/styles.css";

const SoloPage = SoloRoute.component;

// Sitede eğitimi bitirmiş oyuncuyu burada tanıyamayız (depolama ayrı); eğitim
// kendiliğinden açılmasın, düğmesinden açılsın.
closeTutorial();

/** Sayfa düzeni sitedeki `__root.tsx` ile aynıdır. */
function App() {
  useUiSound();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const game = pathname !== "/";
  return (
    <>
      <div
        className={
          game
            ? "relative isolate flex h-[100dvh] flex-col overflow-hidden"
            : "relative isolate flex min-h-screen flex-col"
        }
      >
        <PhotoScene
          scene={pathname === "/solo" ? "solo" : pathname === "/maraton" ? "marathon" : "home"}
        />
        <div className="relative z-10">
          <OfflineHeader />
        </div>
        <div
          className={
            game
              ? "relative z-10 min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
              : "relative z-10 flex-1"
          }
        >
          {pathname === "/solo" ? (
            <SoloPage />
          ) : pathname === "/maraton" ? (
            <MarathonPage />
          ) : (
            <OfflineMenu />
          )}
        </div>
      </div>
      <Tutorial />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
