import { useCallback, useEffect, useRef, useState } from "react";
import { api, type Catalog, type City, type DayMeals, type Plan, type PlanRequest } from "./api";
import { loadSnapshot, saveSnapshot } from "./offline";
import { daysBetween, isoDate } from "./labels";
import { track, unitPrice, type Extra, type Purchase } from "./spending";
import { load, save, type Saved } from "./storage";

const mealsOf = (plan: Plan) => plan.days.map((day) => day.meals);

/** Un nouveau mois commence : garder un résumé de l'ancien, repartir à zéro. */
const closeMonth = (saved: Saved): Saved => {
  const spent = [...saved.purchases, ...saved.extras].reduce((total, item) => total + item.paid, 0);
  const { startDate, budget } = saved.request;

  return {
    ...saved,
    days: null,
    purchases: [],
    extras: [],
    lastMonth: spent > 0 ? { startDate, budget, spent } : saved.lastMonth,
  };
};

const isCurrent = ({ request, days }: Saved) => {
  const age = daysBetween(request.startDate, isoDate(new Date()));
  return days !== null && age >= 0 && age < days.length;
};

/** Dernier menu reçu, s'il correspond encore au mois en cours. */
const currentSnapshot = (saved: Saved) => {
  const snapshot = loadSnapshot();
  const { city, startDate } = saved.request;
  return isCurrent(saved) && snapshot?.city === city && snapshot.startDate === startDate ? snapshot : null;
};

/** État de l'application : ce que la famille demande, le menu, ses courses et ses dépenses. */
export const usePlan = () => {
  const [saved, setSaved] = useState<Saved>(load);
  const [snapshot] = useState(() => currentSnapshot(saved));
  const [cities, setCities] = useState<City[]>(snapshot?.cities ?? []);
  const [catalog, setCatalog] = useState<Catalog | null>(snapshot?.catalog ?? null);
  const [plan, setPlan] = useState<Plan | null>(snapshot?.plan ?? null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const latest = useRef(0);
  const catalogCity = useRef("");
  // Dernière demande envoyée : deux changements rapides ne doivent pas s'effacer.
  const wanted = useRef(saved);

  /** Applique un changement local, sans appeler le serveur. */
  const change = useCallback((update: (current: Saved) => Saved) => {
    wanted.current = update(wanted.current);
    setSaved(wanted.current);
    save(wanted.current);
  }, []);

  const run = useCallback(
    async (request: PlanRequest, ask: (request: PlanRequest) => Promise<Plan>, fresh = false) => {
      const call = ++latest.current;
      const before = wanted.current;
      wanted.current = { ...before, request };
      setStatus("loading");

      try {
        const [nextCatalog, nextPlan] = await Promise.all([
          catalogCity.current === request.city ? null : api.catalog(request.city),
          ask(request),
        ]);
        // Une réponse plus récente est déjà en route : ignorer celle-ci.
        if (call !== latest.current) return false;

        if (nextCatalog) {
          catalogCity.current = request.city;
          setCatalog(nextCatalog);
        }
        setPlan(nextPlan);
        change((current) => ({
          ...(fresh ? closeMonth({ ...current, request: before.request }) : current),
          request,
          days: mealsOf(nextPlan),
          pendingPrices: Object.fromEntries(
            Object.entries(current.pendingPrices).filter(([id, price]) => request.prices[id] !== price),
          ),
        }));
        setStatus("ready");
        return true;
      } catch {
        if (call === latest.current) {
          wanted.current = { ...wanted.current, request: before.request };
          setStatus("error");
        }
        return false;
      }
    },
    [change],
  );

  const start = useCallback(async () => {
    const initial = load();
    wanted.current = initial;

    try {
      setCities(await api.cities());
    } catch {
      setStatus("error");
      return;
    }

    const { request, pendingPrices } = initial;
    const withPrices = { ...request, prices: { ...request.prices, ...pendingPrices } };
    if (isCurrent(initial)) await run(withPrices, (request) => api.costPlan(request, initial.days!));
    else await run({ ...initial.request, startDate: isoDate(new Date()), owned: [] }, api.createPlan, true);
  }, [run]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- premier chargement depuis l'API
    void start();
  }, [start]);

  useEffect(() => {
    if (status !== "ready" || !plan || !catalog || !cities.length) return;
    const { city, startDate } = saved.request;
    saveSnapshot({ cities, city, startDate, catalog, plan });
  }, [status, plan, catalog, cities, saved.request]);

  useEffect(() => {
    if (status !== "error") return;
    const retry = () => void start();
    window.addEventListener("online", retry);
    // L'événement "online" ne vient pas toujours. Sans menu à montrer, réessayer tout seul.
    const timer = plan ? undefined : window.setTimeout(retry, 5000);
    return () => {
      window.removeEventListener("online", retry);
      window.clearTimeout(timer);
    };
  }, [status, start, plan]);

  const recost = (request: PlanRequest, days = wanted.current.days!) =>
    run(request, (next) => api.costPlan(next, days));

  const today = Math.min(
    (plan?.days.length ?? 1) - 1,
    Math.max(0, daysBetween(saved.request.startDate, isoDate(new Date()))),
  );
  const currentWeek = Math.floor(today / 7) + 1;

  return {
    cities,
    catalog,
    plan,
    status,
    today,
    currentWeek,
    request: saved.request,
    purchases: saved.purchases,
    extras: saved.extras,
    lastMonth: saved.lastMonth,
    tracking: plan && track(plan, saved.request, saved.purchases, saved.extras, currentWeek),
    retry: start,

    generate: (changes: Partial<PlanRequest>) => {
      const { request } = wanted.current;
      return run(
        {
          ...request,
          ...changes,
          startDate: isoDate(new Date()),
          owned: [],
          seed: (request.seed * 31 + 17) % 99991,
        },
        api.createPlan,
        true,
      );
    },

    update: (changes: Partial<PlanRequest>) => {
      // Un prix choisi à la main remplace celui qui attendait le réseau.
      if (changes.prices) change((current) => ({ ...current, pendingPrices: {} }));
      return recost({ ...wanted.current.request, ...changes });
    },

    swap: (index: number, meals: DayMeals) =>
      recost(
        wanted.current.request,
        wanted.current.days!.map((day, i) => (i === index ? { ...day, ...meals } : day)),
      ),

    /** Remplace des plats des semaines suivantes pour économiser cette somme. */
    makeCheaper: (saving: number) => {
      const { days, purchases, extras } = wanted.current;
      return run(wanted.current.request, async (request) => {
        let next = await api.cheaperPlan(request, days!, currentWeek * 7, saving);
        // Un plat retiré peut utiliser un produit déjà acheté, sans rien économiser : continuer.
        for (let round = 0; round < 3; round++) {
          const { left } = track(next, request, purchases, extras, currentWeek);
          if (left >= 0) break;
          const again = await api.cheaperPlan(request, mealsOf(next), currentWeek * 7, 1 - left);
          if (again.total >= next.total) break;
          next = again;
        }
        return next;
      });
    },

    /** Note des achats. Le prix vraiment payé sert ensuite pour tout le mois. */
    buy: (purchases: Omit<Purchase, "date">[], priceOf: (id: string) => number) => {
      const date = isoDate(new Date());
      const isNew = (old: Purchase) =>
        !purchases.some((item) => item.week === old.week && item.ingredientId === old.ingredientId);
      change((current) => ({
        ...current,
        purchases: [...current.purchases.filter(isNew), ...purchases.map((item) => ({ ...item, date }))],
      }));

      const learned: Record<string, number> = {};
      for (const item of purchases) {
        const price = unitPrice(item);
        // Un écart de moins de 1 % vient de l'arrondi, pas du magasin.
        if (price === null || Math.abs(price - priceOf(item.ingredientId)) < price * 0.01) continue;
        learned[item.ingredientId] = price;
      }
      if (Object.keys(learned).length === 0) return;
      change((current) => ({ ...current, pendingPrices: { ...current.pendingPrices, ...learned } }));
      const { request, pendingPrices } = wanted.current;
      void recost({ ...request, prices: { ...request.prices, ...pendingPrices } });
    },

    unbuy: (week: number, ingredientId: string) =>
      change((current) => ({
        ...current,
        purchases: current.purchases.filter(
          (item) => item.week !== week || item.ingredientId !== ingredientId,
        ),
      })),

    addExtra: (name: string, paid: number) =>
      change((current) => ({
        ...current,
        extras: [...current.extras, { id: `${Date.now()}`, name, paid, date: isoDate(new Date()) } satisfies Extra],
      })),

    removeExtra: (id: string) =>
      change((current) => ({ ...current, extras: current.extras.filter((item) => item.id !== id) })),
  };
};
