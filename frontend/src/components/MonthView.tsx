import { useState } from "react";
import type { Meal, Plan, Recipe } from "../api";
import { dayDate, dayName, meals, money } from "../labels";
import Tabs from "./Tabs";

type MonthViewProps = {
  plan: Plan;
  today: number;
  activeMeals: Meal[];
  recipes: Map<string, Recipe>;
  onOpen: (index: number) => void;
};

const MonthView = ({ plan, today, activeMeals, recipes, onOpen }: MonthViewProps) => {
  const weeks = Math.ceil(plan.days.length / 7);
  const [week, setWeek] = useState(Math.floor(today / 7));

  return (
    <section aria-labelledby="month-title">
      <h2 id="month-title">Menu dyal chher</h2>
      <p>Wrek 3la nhar bach tchouf l-wasfa.</p>
      <Tabs
        label="Simana"
        options={Array.from({ length: weeks }, (_, i) => [i, `Simana ${i + 1}`])}
        value={week}
        onChange={setWeek}
      />
      {plan.days.slice(week * 7, week * 7 + 7).map((day, i) => {
        const index = week * 7 + i;
        return (
          <button
            key={day.date}
            type="button"
            className={index === today ? "day-row is-today" : "day-row"}
            onClick={() => onOpen(index)}
          >
            <b>
              {dayName(day.date)}
              <small>{dayDate(day.date)}</small>
            </b>
            <span>
              {meals
                .filter(([meal]) => activeMeals.includes(meal))
                .map(([meal]) => (
                  <span key={meal}>{recipes.get(day.meals[meal]!)!.name}</span>
                ))}
            </span>
            <em>{money(day.cost)}</em>
          </button>
        );
      })}
    </section>
  );
};

export default MonthView;
