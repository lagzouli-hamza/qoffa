import type { Category, Kind, Meal } from "./api";

export const meals: [Meal, string][] = [
  ["BREAKFAST", "Ftour"],
  ["LUNCH", "Ghda"],
  ["DINNER", "3cha"],
];

export const mealName = Object.fromEntries(meals) as Record<Meal, string>;

export const minimums: [Kind, string][] = [
  ["RED_MEAT", "L7em 7mer"],
  ["CHICKEN", "Djaj"],
  ["FISH", "Hout"],
];

export const exclusions: [Kind, string][] = [
  ["RED_MEAT", "L7em 7mer"],
  ["CHICKEN", "Djaj"],
  ["FISH", "Hout"],
  ["EGG", "Bid"],
  ["LEGUME", "9atani (l3des, foul...)"],
  ["DAIRY", "7lib w jben"],
];

export const categories: [Category, string][] = [
  ["MEAT", "L7em, djaj, hout"],
  ["VEGETABLE", "Khodra"],
  ["FRUIT", "Fakya"],
  ["DAILY", "Khobz, 7lib w bid"],
  ["PANTRY", "Mouna"],
];

const dayNames = ["L7ed", "Tnin", "Tlat", "Larb3", "Khmis", "Jem3a", "Sebt"];
const monthNames = [
  "yanayer",
  "febrayer",
  "mars",
  "abril",
  "may",
  "yunyu",
  "yulyuz",
  "ghocht",
  "chotanbir",
  "oktober",
  "nowanbir",
  "dojanbir",
];

const pad = (value: number) => String(value).padStart(2, "0");

export const isoDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const dayName = (iso: string) => dayNames[parseDate(iso).getDay()];

export const dayDate = (iso: string) => {
  const date = parseDate(iso);
  return `${date.getDate()} ${monthNames[date.getMonth()]}`;
};

/** Nombre de jours entre deux dates, sans se tromper au changement d'heure. */
export const daysBetween = (from: string, to: string) =>
  Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 864e5);

const number = (value: number, digits: number) =>
  value.toLocaleString("fr-FR", { maximumFractionDigits: digits });

export const money = (value: number, digits = 0) => `${number(value, digits)} DH`;

export const quantity = (value: number, unit: string) => {
  if (unit === "kg" && value < 1) return `${number(value * 1000, 0)} g`;
  if (unit === "L" && value < 1) return `${number(value * 1000, 0)} ml`;
  return `${number(value, 2)} ${unit}`;
};

/** Pour cuisiner : le pain et les oeufs se comptent en moitiés, pas en décimales. */
export const cookingQuantity = (value: number, unit: string) =>
  unit === "kg" || unit === "L"
    ? quantity(value, unit)
    : quantity(Math.ceil(value * 2) / 2, unit);
