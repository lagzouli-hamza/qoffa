import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useEffect, useRef } from "react";

/** Bouton retour d'Android. `goBack` rend false quand il n'y a plus rien à fermer. */
export const useBackButton = (goBack: () => boolean) => {
  const latest = useRef(goBack);
  useEffect(() => {
    latest.current = goBack;
  });

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = App.addListener("backButton", () => {
      if (!latest.current()) void App.exitApp();
    });
    return () => void listener.then((handle) => handle.remove());
  }, []);
};
