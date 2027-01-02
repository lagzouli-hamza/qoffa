import { useMemo, useState } from "react";
import type { Recipe } from "./api";
import Basket from "./components/Basket";
import DayView from "./components/DayView";
import MonthView from "./components/MonthView";
import NewMonthDialog from "./components/NewMonthDialog";
import PriceDialog from "./components/PriceDialog";
import PricesView from "./components/PricesView";
import PurchaseDialog from "./components/PurchaseDialog";
import Settings from "./components/Settings";
import ShoppingView from "./components/ShoppingView";
import Summary from "./components/Summary";
import type { Purchase } from "./spending";
import { useBackButton } from "./useBackButton";
import { usePlan } from "./usePlan";

const views = [
  ["day", "Lyoum"],
  ["month", "Chher"],
  ["shopping", "T9edya"],
  ["prices", "Atmina"],
] as const;

type View = (typeof views)[number][0];

const App = () => {
  const state = usePlan();
  const { plan, catalog, request, status, today, tracking } = state;
  const [view, setView] = useState<View>("day");
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editedPurchase, setEditedPurchase] = useState<Purchase | null>(null);
  const [newMonth, setNewMonth] = useState<Parameters<typeof state.generate>[0] | null>(null);
  const [tooTight, setTooTight] = useState(false);

  const ingredients = useMemo(
    () => new Map(catalog?.ingredients.map((item) => [item.id, item])),
    [catalog],
  );
  const recipes = useMemo(
    () => new Map(catalog?.recipes.map((item) => [item.id, item])),
    [catalog],
  );

  const priceOf = (id: string) => request.prices[id] ?? ingredients.get(id)!.price;
  const recipeCost = (recipe: Recipe) =>
    Object.entries(recipe.items).reduce((cost, [id, amount]) => cost + amount * priceOf(id), 0);

  const day = Math.min(openDay ?? today, (plan?.days.length ?? 1) - 1);

  const scrollToResult = () => document.getElementById("result")?.scrollIntoView();
  const show = (next: View) => {
    setView(next);
    scrollToResult();
  };

  const generate = async (changes: Parameters<typeof state.generate>[0]) => {
    if (!(await state.generate(changes))) return;
    // Le serveur n'a rien trouvé de moins cher : proposer d'augmenter le budget.
    setTooTight(true);
    setOpenDay(null);
    show("day");
  };

  const askGenerate = (changes: Parameters<typeof state.generate>[0]) => {
    // Un nouveau menu remet les dépenses à zéro : demander d'abord.
    if (tracking?.started) setNewMonth(changes);
    else void generate(changes);
  };

  const makeCheaper = async () => {
    if (!tracking) return;
    // Une marge de 1 DH évite de rester juste au-dessus à cause des arrondis.
    if (await state.makeCheaper(1 - tracking.left)) setTooTight(true);
  };

  const update = (changes: Parameters<typeof state.update>[0]) => {
    setTooTight(false);
    void state.update(changes);
  };

  useBackButton(() => {
    if (newMonth || editedPurchase || editing) {
      setNewMonth(null);
      setEditedPurchase(null);
      setEditing(null);
      return true;
    }
    if (view === "day" && openDay === null) return false;
    setOpenDay(null);
    show("day");
    return true;
  });

  const editedIngredient = editing ? ingredients.get(editing) : undefined;

  return (
    <>
      <header>
        <div className="wrap">
          <div>
            <h1>Chno ntyebo lyoum?</h1>
            <p>Dkhel l-budget dyal chher. Qoffa t9ad lik l-menu w chno t9da.</p>
            {state.cities.length > 0 && (
              <Settings
                key={request.budget}
                request={request}
                cities={state.cities}
                busy={status === "loading"}
                onGenerate={askGenerate}
                onCity={(city) => update({ city })}
              />
            )}
          </div>
          <Basket daily={request.budget / request.people / 30} />
        </div>
      </header>

      <div id="result">
        {status === "error" && (
          <div className="alert" role="alert">
            <div className="wrap">
              <span>
                {plan
                  ? "Ma kaynch réseau. L-menu, l-liste w chra dyalek khddamin. Bach tbeddel l-menu wla l-atmina khassek connexion."
                  : "Ma 9dernach nweslo l serveur. Chouf l-connexion w 3awd jerreb."}
              </span>
              <button className="button" type="button" onClick={() => void state.retry()}>
                3awd jerreb
              </button>
            </div>
          </div>
        )}

        {plan && catalog && tracking && (
          <>
            <Summary
              plan={plan}
              request={request}
              tracking={tracking}
              tooTight={tooTight}
              canMakeCheaper={state.currentWeek * 7 < plan.days.length}
              busy={status === "loading"}
              onMakeCheaper={() => void makeCheaper()}
              onRaiseBudget={(budget) => update({ budget })}
              onRebuild={() => void generate({})}
            />

            <main className="wrap">
              {view === "day" && (
                <DayView
                  plan={plan}
                  index={day}
                  today={today}
                  people={request.people}
                  activeMeals={request.meals}
                  excluded={request.excluded}
                  recipes={recipes}
                  ingredients={ingredients}
                  recipeCost={recipeCost}
                  onMove={setOpenDay}
                  onSwap={(meal, id) => {
                    setTooTight(false);
                    void state.swap(day, { [meal]: id });
                  }}
                />
              )}
              {view === "month" && (
                <MonthView
                  plan={plan}
                  today={today}
                  activeMeals={request.meals}
                  recipes={recipes}
                  lastMonth={state.lastMonth}
                  onOpen={(index) => {
                    setOpenDay(index);
                    show("day");
                  }}
                />
              )}
              {view === "shopping" && (
                <ShoppingView
                  plan={plan}
                  currentWeek={state.currentWeek}
                  ingredients={ingredients}
                  owned={request.owned}
                  purchases={state.purchases}
                  extras={state.extras}
                  onBuy={(purchases) => {
                    setTooTight(false);
                    state.buy(purchases, priceOf);
                  }}
                  onUnbuy={state.unbuy}
                  onEditPurchase={setEditedPurchase}
                  onAddExtra={(name, paid) => {
                    setTooTight(false);
                    state.addExtra(name, paid);
                  }}
                  onRemoveExtra={state.removeExtra}
                  onEdit={setEditing}
                />
              )}
              {view === "prices" && (
                <PricesView
                  city={request.city}
                  ingredients={catalog.ingredients}
                  prices={request.prices}
                  onEdit={setEditing}
                  onReset={() => update({ prices: {} })}
                />
              )}
            </main>

            <nav aria-label="Menu">
              <div>
                {views.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-current={view === id ? "page" : undefined}
                    onClick={() => show(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </nav>
          </>
        )}

        {!plan && status === "loading" && (
          <p className="wrap loading" role="status">
            Kanwejjdo l-menu...
          </p>
        )}
      </div>

      {newMonth && tracking && (
        <NewMonthDialog
          spent={tracking.spent}
          onConfirm={() => void generate(newMonth)}
          onClose={() => setNewMonth(null)}
        />
      )}

      {editedPurchase && ingredients.has(editedPurchase.ingredientId) && (
        <PurchaseDialog
          ingredient={ingredients.get(editedPurchase.ingredientId)!}
          purchase={editedPurchase}
          onSave={(quantity, paid) => {
            setTooTight(false);
            state.buy([{ ...editedPurchase, quantity, paid }], priceOf);
          }}
          onUndo={() => state.unbuy(editedPurchase.week, editedPurchase.ingredientId)}
          onClose={() => setEditedPurchase(null)}
        />
      )}

      {editedIngredient && (
        <PriceDialog
          ingredient={editedIngredient}
          city={request.city}
          price={priceOf(editedIngredient.id)}
          owned={request.owned.includes(editedIngredient.id)}
          onClose={() => setEditing(null)}
          onSave={(price) => {
            const prices = { ...request.prices };
            if (price === editedIngredient.price) delete prices[editedIngredient.id];
            else prices[editedIngredient.id] = price;
            update({ prices });
          }}
          onToggleOwned={() =>
            update({
              owned: request.owned.includes(editedIngredient.id)
                ? request.owned.filter((id) => id !== editedIngredient.id)
                : [...request.owned, editedIngredient.id],
            })
          }
        />
      )}
    </>
  );
};

export default App;
