import type { Plan, PlanRequest } from "./api";

/** Un produit de la liste, acheté pour de vrai. week = 0 pour la réserve du mois. */
export type Purchase = {
  week: number;
  ingredientId: string;
  quantity: number;
  paid: number;
  date: string;
};

/** Une dépense de nourriture qui n'était pas dans la liste. */
export type Extra = { id: string; name: string; paid: number; date: string };

export type Tracking = {
  started: boolean;
  spent: number;
  toBuy: number;
  /** Ce qui restera à la fin du mois, négatif si le budget sera dépassé. */
  left: number;
};

const sum = (items: { paid: number }[]) => items.reduce((total, item) => total + item.paid, 0);

export const findPurchase = (purchases: Purchase[], week: number, ingredientId: string) =>
  purchases.find((item) => item.week === week && item.ingredientId === ingredientId);

/** Compare l'argent vraiment dépensé et les courses qui restent au budget. */
export const track = (
  plan: Plan,
  request: PlanRequest,
  purchases: Purchase[],
  extras: Extra[],
  currentWeek: number,
): Tracking => {
  const spent = sum(purchases) + sum(extras);
  let toBuy = 0;

  for (const list of plan.shopping) {
    // Une semaine passée est terminée : ce qui n'a pas été coché n'est plus à acheter.
    if (list.week > 0 && list.week < currentWeek) continue;
    for (const line of list.lines) {
      const bought = findPurchase(purchases, list.week, line.ingredientId)?.quantity ?? 0;
      toBuy += line.cost * Math.max(0, 1 - bought / line.quantity);
    }
  }

  return {
    started: purchases.length + extras.length > 0,
    spent,
    toBuy,
    left: request.budget - request.otherCosts - spent - toBuy,
  };
};

/** Prix à l'unité d'un achat, ou null s'il ne nous apprend rien (cadeau). */
export const unitPrice = ({ paid, quantity }: Pick<Purchase, "paid" | "quantity">) =>
  paid > 0 && quantity > 0 ? Math.round((paid / quantity) * 100) / 100 : null;
