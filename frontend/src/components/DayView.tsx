import { useState } from "react";
import type { Ingredient, Meal, Plan, Recipe } from "../api";
import { cookingQuantity, dayDate, dayName, mealName, meals, money } from "../labels";
import Modal from "./Modal";

const FRUIT_PER_PERSON = 0.15;

type DayViewProps = {
  plan: Plan;
  index: number;
  today: number;
  people: number;
  activeMeals: Meal[];
  excluded: string[];
  recipes: Map<string, Recipe>;
  ingredients: Map<string, Ingredient>;
  recipeCost: (recipe: Recipe) => number;
  onMove: (index: number) => void;
  onSwap: (meal: Meal, recipeId: string) => void;
};

const DayView = ({
  plan,
  index,
  today,
  people,
  activeMeals,
  excluded,
  recipes,
  ingredients,
  recipeCost,
  onMove,
  onSwap,
}: DayViewProps) => {
  const [swapping, setSwapping] = useState<Meal | null>(null);
  const day = plan.days[index];
  const name = dayName(day.date);
  const title =
    index === today
      ? `Lyoum, ${name}`
      : index === today + 1
        ? `Ghedda, ${name}`
        : `${name} ${dayDate(day.date)}`;

  const recipeOf = (meal: Meal) => recipes.get(day.meals[meal]!)!;

  const alternatives = (meal: Meal) => {
    const used = (id: string) =>
      plan.days
        .slice(Math.max(0, index - 3), index + 4)
        .filter((near) => near.meals[meal] === id).length;

    return [...recipes.values()]
      .filter(
        (recipe) =>
          recipe.meals.includes(meal) &&
          !excluded.includes(recipe.kind) &&
          recipe.id !== day.meals[meal],
      )
      .sort((a, b) => b.quality - used(b.id) * 4 - (a.quality - used(a.id) * 4));
  };

  return (
    <section aria-label={title}>
      <div className="day-switch">
        <button type="button" aria-label="Nhar li 9bel" disabled={index === 0} onClick={() => onMove(index - 1)}>
          ‹
        </button>
        <div>
          <h2>{title}</h2>
          <p>
            {dayDate(day.date)}, {money(day.cost)} l {people}
            {people === 1 ? " wa7ed" : " dyal nnas"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Nhar li mn be3d"
          disabled={index === plan.days.length - 1}
          onClick={() => onMove(index + 1)}
        >
          ›
        </button>
      </div>

      <div className="meals">
        {meals
          .filter(([meal]) => activeMeals.includes(meal))
          .map(([meal, label]) => {
            const recipe = recipeOf(meal);
            const fruit = meal === "LUNCH" && day.fruitId ? ingredients.get(day.fruitId) : null;

            return (
              <article className="meal" key={meal}>
                <p className="meal-name">{label}</p>
                <h3>{recipe.name}</h3>
                <p>
                  {recipe.minutes} d9i9a, {money(recipeCost(recipe) * people)}
                </p>
                <ul>
                  {Object.entries(recipe.items).map(([id, amount]) => {
                    const ingredient = ingredients.get(id)!;
                    return (
                      <li key={id}>
                        <span>{ingredient.name}</span>
                        <b>{cookingQuantity(amount * people, ingredient.unit)}</b>
                      </li>
                    );
                  })}
                  {fruit && (
                    <li>
                      <span>{fruit.name} (fakya)</span>
                      <b>{cookingQuantity(FRUIT_PER_PERSON * people, fruit.unit)}</b>
                    </li>
                  )}
                </ul>
                <ol>
                  {recipe.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <button className="button quiet" type="button" onClick={() => setSwapping(meal)}>
                  Beddel had l-wajba
                </button>
              </article>
            );
          })}
      </div>

      {swapping && (
        <Modal title="Beddel l-wajba" onClose={() => setSwapping(null)}>
          <p>
            {mealName[swapping]} dyal {name}. Daba: {recipeOf(swapping).name}.
          </p>
          <div className="options">
            {alternatives(swapping).map((recipe) => {
              const difference = Math.round((recipeCost(recipe) - recipeCost(recipeOf(swapping))) * people);
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => {
                    onSwap(swapping, recipe.id);
                    setSwapping(null);
                  }}
                >
                  <span>
                    {recipe.name}
                    <small>{recipe.minutes} d9i9a</small>
                  </span>
                  <span className={difference > 0 ? "more" : "less"}>
                    {difference > 0 ? "+" : ""}
                    {difference} DH
                  </span>
                </button>
              );
            })}
          </div>
          <button className="button quiet" type="button" onClick={() => setSwapping(null)}>
            Sedd
          </button>
        </Modal>
      )}
    </section>
  );
};

export default DayView;
