import type { DayMeals, PlanRequest } from "./api";
import { isoDate } from "./labels";
import type { Extra, Purchase } from "./spending";

export type Saved = {
  request: PlanRequest;
  days: DayMeals[] | null;
  purchases: Purchase[];
  extras: Extra[];
  /** Prix appris pendant un achat sans réseau, à envoyer au serveur ensuite. */
  pendingPrices: Record<string, number>;
  /** Résumé du mois précédent, gardé quand un nouveau mois commence. */
  lastMonth: { startDate: string; budget: number; spent: number } | null;
};

const KEY = "qoffa";

const defaults = (): Saved => ({
  request: {
    budget: 2500,
    otherCosts: 0,
    people: 4,
    city: "Tanja",
    startDate: isoDate(new Date()),
    meals: ["BREAKFAST", "LUNCH", "DINNER"],
    excluded: [],
    weeklyMinimum: { RED_MEAT: 1, CHICKEN: 2, FISH: 1 },
    fruit: true,
    owned: [],
    prices: {},
    seed: 7,
  },
  days: null,
  purchases: [],
  extras: [],
  pendingPrices: {},
  lastMonth: null,
});

export const load = (): Saved => {
  const initial = defaults();

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    if (!saved) return initial;
    return {
      ...initial,
      ...saved,
      request: { ...initial.request, ...saved.request },
    };
  } catch {
    return initial;
  }
};

export const save = (value: Saved) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Navigation privée : l'application marche, mais rien n'est gardé.
  }
};
