import { useState } from "react";
import type { Ingredient, Plan, ShoppingLine } from "../api";
import { findPurchase, type Extra, type Purchase } from "../spending";
import { categories, dayDate, dayName, money, quantity } from "../labels";
import Extras from "./Extras";
import Tabs from "./Tabs";

const PANTRY = 0;
const EVERYTHING = -1;

type ShoppingViewProps = {
  plan: Plan;
  currentWeek: number;
  ingredients: Map<string, Ingredient>;
  owned: string[];
  purchases: Purchase[];
  extras: Extra[];
  onBuy: (purchases: Omit<Purchase, "date">[]) => void;
  onUnbuy: (week: number, ingredientId: string) => void;
  onEditPurchase: (purchase: Purchase) => void;
  onAddExtra: (name: string, paid: number) => void;
  onRemoveExtra: (id: string) => void;
  onEdit: (ingredientId: string) => void;
};

const merge = (lines: ShoppingLine[]) => {
  const totals = new Map<string, ShoppingLine>();
  for (const line of lines) {
    const previous = totals.get(line.ingredientId);
    totals.set(line.ingredientId, {
      ingredientId: line.ingredientId,
      quantity: (previous?.quantity ?? 0) + line.quantity,
      cost: (previous?.cost ?? 0) + line.cost,
    });
  }
  return [...totals.values()];
};

const sum = (lines: ShoppingLine[]) => lines.reduce((total, line) => total + line.cost, 0);

const ShoppingView = ({
  plan,
  currentWeek,
  ingredients,
  owned,
  purchases,
  extras,
  onBuy,
  onUnbuy,
  onEditPurchase,
  onAddExtra,
  onRemoveExtra,
  onEdit,
}: ShoppingViewProps) => {
  const [tab, setTab] = useState(currentWeek);
  const [copy, setCopy] = useState("Nsekh l-liste");

  const everything = tab === EVERYTHING;
  const lines = everything
    ? merge(plan.shopping.flatMap((list) => list.lines))
    : (plan.shopping.find((list) => list.week === tab)?.lines ?? []);
  const purchaseOf = (line: ShoppingLine) =>
    everything ? undefined : findPurchase(purchases, tab, line.ingredientId);
  const asPurchase = (line: ShoppingLine) => ({
    week: tab,
    ingredientId: line.ingredientId,
    quantity: line.quantity,
    paid: Math.round(line.cost * 100) / 100,
  });
  const remaining = everything ? [] : lines.filter((line) => !purchaseOf(line));
  const inTab = everything ? purchases : purchases.filter((item) => item.week === tab);
  const paid = inTab.reduce((total, item) => total + item.paid, 0);
  const title = everything ? "Kolchi" : tab === PANTRY ? "Mouna dyal chher" : `Simana ${tab}`;

  const groups = categories
    .map(([category, label]) => ({
      label,
      lines: lines.filter((line) => ingredients.get(line.ingredientId)!.category === category),
    }))
    .filter((group) => group.lines.length > 0);

  const help = () => {
    if (everything) return "Kolchi li ghadi tchri f chher, m3a l-mouna.";
    if (tab === PANTRY) return "Hadi katchriha merra we7da f lwl dyal chher.";
    const start = plan.days[(tab - 1) * 7].date;
    return `Mn ${dayName(start)} ${dayDate(start)}. Khobz chrih koll nhar. Zit, 9atani w atay kaynin f "Mouna dyal chher".`;
  };

  const copyList = async () => {
    const text = [
      `Qoffa, ${title} (${money(sum(lines))})`,
      ...groups.flatMap((group) =>
        group.lines.map((line) => {
          const ingredient = ingredients.get(line.ingredientId)!;
          return `- ${ingredient.name}: ${quantity(line.quantity, ingredient.unit)} = ${money(line.cost, 1)}`;
        }),
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopy("Tnesskhat");
    } catch {
      setCopy("Ma bghatch tnessekh");
    }
    window.setTimeout(() => setCopy("Nsekh l-liste"), 1800);
  };

  return (
    <section aria-labelledby="shopping-title">
      <h2 id="shopping-title">Chno t9da</h2>
      <p>{help()}</p>
      <Tabs
        label="Liste"
        options={[
          ...plan.shopping
            .filter((list) => list.week > 0)
            .map((list): [number, string] => [list.week, `Simana ${list.week}`]),
          [PANTRY, "Mouna dyal chher"],
          [EVERYTHING, "Kolchi"],
        ]}
        value={tab}
        onChange={setTab}
      />
      <p className="list-total">
        {money(sum(lines))}
        {paid > 0 && `, chriti b ${money(paid)}`}
      </p>

      <div className="groups">
        {groups.map((group) => (
          <div key={group.label}>
            <h3>
              {group.label}, {money(sum(group.lines))}
            </h3>
            {group.lines.map((line) => {
              const ingredient = ingredients.get(line.ingredientId)!;
              const purchase = purchaseOf(line);
              const missing = purchase ? line.quantity - purchase.quantity : 0;
              const content = (
                <>
                  <span>
                    {ingredient.name}
                    {missing > 0.001 && <small>Khass mazal {quantity(missing, ingredient.unit)}</small>}
                  </span>
                  <span>{quantity(line.quantity, ingredient.unit)}</span>
                </>
              );
              return (
                <div className="line" key={line.ingredientId}>
                  {everything ? (
                    <span className="line-text">{content}</span>
                  ) : (
                    <label>
                      <input
                        type="checkbox"
                        checked={purchase !== undefined}
                        onChange={() =>
                          purchase ? onUnbuy(tab, line.ingredientId) : onBuy([asPurchase(line)])
                        }
                      />
                      {content}
                    </label>
                  )}
                  <button
                    type="button"
                    aria-label={
                      purchase ? `Ch7al khlesti f ${ingredient.name}` : `Beddel taman dyal ${ingredient.name}`
                    }
                    onClick={() => (purchase ? onEditPurchase(purchase) : onEdit(ingredient.id))}
                  >
                    {money(purchase?.paid ?? line.cost, 1)}
                  </button>
                </div>
              );
            })}
          </div>
        ))}

        {owned.length > 0 && tab <= PANTRY && (
          <div>
            <h3>3ndek f ddar</h3>
            {owned.map((id) => (
              <div className="line" key={id}>
                <span className="line-text">
                  <span>{ingredients.get(id)?.name}</span>
                </span>
                <button type="button" onClick={() => onEdit(id)}>
                  Beddel
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="hint">
        3lem 3la li chriti. Ila khlesti taman akhor, wrek 3la taman w kteb ch7al. 9bel ma tchri, wrek 3lih bach
        tbeddlo wla tgoul bli 3ndek f ddar.
      </p>
      <div className="actions">
        {remaining.length > 0 && (
          <button className="button" type="button" onClick={() => onBuy(remaining.map(asPurchase))}>
            {remaining.length === lines.length ? "Chrit kolchi" : "Chrit li b9a"}
          </button>
        )}
        <button className="button quiet" type="button" onClick={copyList}>
          {copy}
        </button>
      </div>

      <Extras extras={extras} onAdd={onAddExtra} onRemove={onRemoveExtra} />
    </section>
  );
};

export default ShoppingView;
