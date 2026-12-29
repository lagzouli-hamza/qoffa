import type { DayMeals, PlanRequest } from "./api";
import { isoDate } from "./labels";

export type Saved = {
  request: PlanRequest;
  days: DayMeals[] | null;
  /** Lignes déjà achetées, sous la forme "semaine:ingrédient". */
  bought: string[];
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
  bought: [],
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
