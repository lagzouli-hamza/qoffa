import { useCallback, useEffect, useRef, useState } from "react";
import {
  api,
  type Catalog,
  type City,
  type DayMeals,
  type Plan,
  type PlanRequest,
} from "./api";
import { daysBetween, isoDate } from "./labels";
import { load, save, type Saved } from "./storage";

const mealsOf = (plan: Plan) => plan.days.map((day) => day.meals);

/** État de l'application : ce que la famille demande, le menu et ses courses. */
export const usePlan = () => {
  const [saved, setSaved] = useState<Saved>(load);
  const [cities, setCities] = useState<City[]>([]);
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const latest = useRef(0);
  const catalogCity = useRef("");

  /** Demande un menu (days = null) ou le recalcul d'un menu existant. */
  const run = useCallback(
    async (request: PlanRequest, days: DayMeals[] | null, bought: string[]) => {
      const call = ++latest.current;
      setStatus("loading");

      try {
        const [nextCatalog, nextPlan] = await Promise.all([
          catalogCity.current === request.city ? null : api.catalog(request.city),
          days ? api.costPlan(request, days) : api.createPlan(request),
        ]);
        // Une réponse plus récente est déjà en route : ignorer celle-ci.
        if (call !== latest.current) return false;

        const next = { request, days: mealsOf(nextPlan), bought };
        if (nextCatalog) {
          catalogCity.current = request.city;
          setCatalog(nextCatalog);
        }
        setPlan(nextPlan);
        setSaved(next);
        save(next);
        setStatus("ready");
        return true;
      } catch {
        if (call === latest.current) setStatus("error");
        return false;
      }
    },
    [],
  );

  const start = useCallback(async () => {
    const initial = load();
    const age = daysBetween(initial.request.startDate, isoDate(new Date()));
    const current = initial.days && age >= 0 && age < initial.days.length;

    try {
      setCities(await api.cities());
    } catch {
      setStatus("error");
      return;
    }

    await run(
      current
        ? initial.request
        : { ...initial.request, startDate: isoDate(new Date()), owned: [] },
      current ? initial.days : null,
      current ? initial.bought : [],
    );
  }, [run]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- premier chargement depuis l'API
    void start();
  }, [start]);

  return {
    cities,
    catalog,
    plan,
    status,
    request: saved.request,
    bought: saved.bought,
    retry: start,

    generate: (changes: Partial<PlanRequest>) =>
      run(
        {
          ...saved.request,
          ...changes,
          startDate: isoDate(new Date()),
          owned: [],
          seed: (saved.request.seed * 31 + 17) % 99991,
        },
        null,
        [],
      ),

    update: (changes: Partial<PlanRequest>) =>
      run({ ...saved.request, ...changes }, saved.days, saved.bought),

    swap: (index: number, meals: DayMeals) =>
      run(
        saved.request,
        saved.days!.map((day, i) => (i === index ? { ...day, ...meals } : day)),
        saved.bought,
      ),

    toggleBought: (line: string) => {
      const next = {
        ...saved,
        bought: saved.bought.includes(line)
          ? saved.bought.filter((item) => item !== line)
          : [...saved.bought, line],
      };
      setSaved(next);
      save(next);
    },
  };
};

export type PlanState = ReturnType<typeof usePlan>;
