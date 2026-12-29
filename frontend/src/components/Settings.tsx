import { useState, type FormEvent } from "react";
import type { City, Kind, Meal, PlanRequest } from "../api";
import { exclusions, meals, minimums } from "../labels";

type SettingsProps = {
  request: PlanRequest;
  cities: City[];
  busy: boolean;
  onGenerate: (changes: Partial<PlanRequest>) => void;
  onCity: (city: string) => void;
};

type StepperProps = {
  id: string;
  value: string;
  step: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: string) => void;
};

const Stepper = ({ id, value, step, min, max, unit, onChange }: StepperProps) => {
  const move = (delta: number) =>
    onChange(String(Math.min(max, Math.max(min, (Number(value) || 0) + delta))));

  return (
    <span className="number">
      <button type="button" aria-label={`N9es ${unit}`} onClick={() => move(-step)}>
        −
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        required
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <button type="button" aria-label={`Zid ${unit}`} onClick={() => move(step)}>
        +
      </button>
    </span>
  );
};

const toggle = <T,>(list: T[], value: T) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const Settings = ({ request, cities, busy, onGenerate, onCity }: SettingsProps) => {
  const [budget, setBudget] = useState(String(request.budget));
  const [people, setPeople] = useState(String(request.people));
  const [otherCosts, setOtherCosts] = useState(String(request.otherCosts));
  const [weeklyMinimum, setWeeklyMinimum] = useState(request.weeklyMinimum);
  const [excluded, setExcluded] = useState<Kind[]>(request.excluded);
  const [chosenMeals, setChosenMeals] = useState<Meal[]>(request.meals);
  const [fruit, setFruit] = useState(request.fruit);

  const reserved = minimums.reduce(
    (sum, [kind]) => sum + (weeklyMinimum[kind] ?? 0),
    0,
  );

  const setMinimum = (kind: Kind, delta: number) => {
    const next = (weeklyMinimum[kind] ?? 0) + delta;
    // Six déjeuners au plus : le vendredi reste libre pour le couscous.
    if (next < 0 || (delta > 0 && reserved >= 6)) return;
    setWeeklyMinimum({ ...weeklyMinimum, [kind]: next });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onGenerate({
      budget: Number(budget),
      people: Math.round(Number(people)),
      otherCosts: Number(otherCosts) || 0,
      weeklyMinimum,
      excluded,
      meals: chosenMeals,
      fruit,
    });
  };

  return (
    <form className="settings" onSubmit={submit}>
      <label htmlFor="budget">
        Budget dyal chher (DH)
        <Stepper id="budget" value={budget} step={100} min={200} max={30000} unit="100 DH" onChange={setBudget} />
      </label>
      <label htmlFor="people">
        Ch7al dyal nnas
        <Stepper id="people" value={people} step={1} min={1} max={12} unit="wa7ed" onChange={setPeople} />
      </label>
      <label htmlFor="city">
        Lmdina
        <select id="city" value={request.city} onChange={(event) => onCity(event.target.value)}>
          {cities.map((city) => (
            <option key={city.name}>{city.name}</option>
          ))}
        </select>
      </label>
      <button className="button" disabled={busy}>
        {busy ? "Tsenna..." : "9ad l-menu"}
      </button>

      <details>
        <summary>L7em, chno ma katakloch, w masarif khrin</summary>

        <p>F simana, 3la l-a9al</p>
        <div className="chips">
          {minimums.map(([kind, label]) => (
            <span key={kind} className="chip-stepper">
              {label}
              <button type="button" aria-label={`N9es ${label}`} onClick={() => setMinimum(kind, -1)}>
                −
              </button>
              <b>{weeklyMinimum[kind] ?? 0}</b>
              <button type="button" aria-label={`Zid ${label}`} onClick={() => setMinimum(kind, 1)}>
                +
              </button>
            </span>
          ))}
        </div>

        <p>Chno ma katakloch</p>
        <div className="chips">
          {exclusions.map(([kind, label]) => (
            <label key={kind}>
              <input
                type="checkbox"
                checked={excluded.includes(kind)}
                onChange={() => setExcluded(toggle(excluded, kind))}
              />
              Bla {label}
            </label>
          ))}
        </div>

        <p>Ina wajbat</p>
        <div className="chips">
          {meals.map(([meal, label]) => (
            <label key={meal}>
              <input
                type="checkbox"
                checked={chosenMeals.includes(meal)}
                disabled={chosenMeals.length === 1 && chosenMeals[0] === meal}
                onChange={() => setChosenMeals(toggle(chosenMeals, meal))}
              />
              {label}
            </label>
          ))}
          <label>
            <input type="checkbox" checked={fruit} onChange={() => setFruit(!fruit)} />
            Fakya koll nhar
          </label>
        </div>

        <label htmlFor="other">
          Masarif khrin f chher: bouta, lma... (DH)
          <Stepper id="other" value={otherCosts} step={10} min={0} max={5000} unit="10 DH" onChange={setOtherCosts} />
        </label>
      </details>
    </form>
  );
};

export default Settings;
