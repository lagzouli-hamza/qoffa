import { useState } from "react";
import type { Ingredient, Plan, ShoppingLine } from "../api";
import { categories, dayDate, dayName, money, quantity } from "../labels";
import Tabs from "./Tabs";

const PANTRY = 0;
const EVERYTHING = -1;

type ShoppingViewProps = {
  plan: Plan;
  today: number;
  ingredients: Map<string, Ingredient>;
  owned: string[];
  bought: string[];
  onToggle: (line: string) => void;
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

const ShoppingView = ({ plan, today, ingredients, owned, bought, onToggle, onEdit }: ShoppingViewProps) => {
  const [tab, setTab] = useState(Math.floor(today / 7) + 1);
  const [copy, setCopy] = useState("Nsekh l-liste");

  const everything = tab === EVERYTHING;
  const lines = everything
    ? merge(plan.shopping.flatMap((list) => list.lines))
    : (plan.shopping.find((list) => list.week === tab)?.lines ?? []);
  const key = (line: ShoppingLine) => `${tab}:${line.ingredientId}`;
  const paid = everything ? 0 : sum(lines.filter((line) => bought.includes(key(line))));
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
              const content = (
                <>
                  <span>{ingredient.name}</span>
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
                        checked={bought.includes(key(line))}
                        onChange={() => onToggle(key(line))}
                      />
                      {content}
                    </label>
                  )}
                  <button
                    type="button"
                    aria-label={`Beddel taman dyal ${ingredient.name}`}
                    onClick={() => onEdit(ingredient.id)}
                  >
                    {money(line.cost, 1)}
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

      <p className="hint">Wrek 3la taman bach tbeddlo, wla bach tgoul bli 3ndek f ddar.</p>
      <button className="button quiet" type="button" onClick={copyList}>
        {copy}
      </button>
    </section>
  );
};

export default ShoppingView;
