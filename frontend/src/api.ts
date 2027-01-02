export type Meal = "BREAKFAST" | "LUNCH" | "DINNER";
export type Kind =
  | "RED_MEAT"
  | "CHICKEN"
  | "FISH"
  | "EGG"
  | "LEGUME"
  | "DAIRY"
  | "OTHER";
export type Category = "MEAT" | "VEGETABLE" | "FRUIT" | "DAILY" | "PANTRY";

export type City = { name: string; region: string };

export type Ingredient = {
  id: string;
  name: string;
  unit: string;
  category: Category;
  pantry: boolean;
  price: number;
  source: "REGION" | "MARKET" | "ESTIMATE";
};

export type Recipe = {
  id: string;
  name: string;
  meals: Meal[];
  quality: number;
  minutes: number;
  kind: Kind;
  items: Record<string, number>;
  steps: string[];
};

export type Catalog = { ingredients: Ingredient[]; recipes: Recipe[] };

export type DayMeals = Partial<Record<Meal, string>>;

export type PlanDay = {
  date: string;
  meals: DayMeals;
  fruitId: string | null;
  cost: number;
};

export type ShoppingLine = {
  ingredientId: string;
  quantity: number;
  cost: number;
};

export type ShoppingList = { week: number; lines: ShoppingLine[]; cost: number };

export type Plan = {
  days: PlanDay[];
  shopping: ShoppingList[];
  total: number;
  remaining: number;
  withinBudget: boolean;
};

export type PlanRequest = {
  budget: number;
  otherCosts: number;
  people: number;
  city: string;
  startDate: string;
  meals: Meal[];
  excluded: Kind[];
  weeklyMinimum: Partial<Record<Kind, number>>;
  fruit: boolean;
  owned: string[];
  prices: Record<string, number>;
  seed: number;
};

/** Vide sur le site, où l'API est à la même adresse. L'application Android appelle le serveur. */
const SERVER = import.meta.env.VITE_API_URL ?? "";

const call = async <T>(path: string, body?: unknown): Promise<T> => {
  const response = await fetch(`${SERVER}/api${path}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  return response.json() as Promise<T>;
};

export const api = {
  cities: () => call<City[]>("/cities"),
  catalog: (city: string) =>
    call<Catalog>(`/catalog?city=${encodeURIComponent(city)}`),
  createPlan: (request: PlanRequest) => call<Plan>("/plans", request),
  costPlan: (request: PlanRequest, days: DayMeals[]) =>
    call<Plan>("/plans/cost", { request, days }),
  cheaperPlan: (request: PlanRequest, days: DayMeals[], fromDay: number, saving: number) =>
    call<Plan>("/plans/cheaper", { plan: { request, days }, fromDay, saving }),
};
