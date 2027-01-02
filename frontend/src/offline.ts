import { Capacitor } from "@capacitor/core";
import type { Catalog, City, Plan } from "./api";

/** Dernières réponses du serveur, pour ouvrir l'application au souk sans réseau. */
export type Snapshot = {
  cities: City[];
  city: string;
  startDate: string;
  catalog: Catalog;
  plan: Plan;
};

const KEY = "qoffa-snapshot";
const CACHE = "qoffa";

export const loadSnapshot = (): Snapshot | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Snapshot | null;
  } catch {
    return null;
  }
};

export const saveSnapshot = (snapshot: Snapshot) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    // Stockage refusé ou plein : l'application marche quand même avec le réseau.
  }
};

/** Garde les fichiers du site pour l'ouvrir sans réseau. L'application Android les contient déjà. */
export const keepSiteOffline = async () => {
  if (!import.meta.env.PROD || Capacitor.isNativePlatform() || !("serviceWorker" in navigator)) return;

  try {
    await navigator.serviceWorker.register("/sw.js");
    await document.fonts.ready;
    const files = performance
      .getEntriesByType("resource")
      .map((entry) => new URL(entry.name))
      .filter((url) => url.origin === location.origin && url.pathname.startsWith("/assets/"))
      .map((url) => url.pathname);
    const wanted = new Set(["/", ...files]);

    const cache = await caches.open(CACHE);
    await cache.addAll([...wanted]);
    // Les fichiers des anciennes versions ne servent plus.
    for (const request of await cache.keys()) {
      if (!wanted.has(new URL(request.url).pathname)) await cache.delete(request);
    }
  } catch {
    // Pas de cache : le site reste utilisable avec le réseau.
  }
};
