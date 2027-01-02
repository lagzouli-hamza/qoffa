import type { Plan, PlanRequest } from "../api";
import { money } from "../labels";
import type { Tracking } from "../spending";

type SummaryProps = {
  plan: Plan;
  request: PlanRequest;
  tracking: Tracking;
  /** Vrai si même le menu le moins cher dépasse le budget. */
  tooTight: boolean;
  /** Reste-t-il des semaines dont on peut encore changer le menu ? */
  canMakeCheaper: boolean;
  busy: boolean;
  onRaiseBudget: (budget: number) => void;
  onRebuild: () => void;
  onMakeCheaper: () => void;
};

const roundUp = (value: number) => Math.ceil(value / 50) * 50;

const Summary = ({
  plan,
  request,
  tracking,
  tooTight,
  canMakeCheaper,
  busy,
  onRaiseBudget,
  onRebuild,
  onMakeCheaper,
}: SummaryProps) => {
  const { started, spent, toBuy, left } = tracking;
  const share = (value: number) => `${Math.min(100, (value / request.budget) * 100)}%`;
  // Moins d'un dirham d'écart vient des arrondis.
  const over = started ? left < -1 : !plan.withinBudget;
  const missing = started ? -left : -plan.remaining;
  const raise = (
    <button className="button" type="button" onClick={() => onRaiseBudget(roundUp(request.budget + missing))}>
      Dir l-budget {money(roundUp(request.budget + missing))}
    </button>
  );

  return (
    <>
      <section className="summary" aria-label="Moulakhas">
        <div className="wrap">
          {started ? (
            <>
              <p>
                <b>{money(spent)}</b>srefti
              </p>
              <p>
                <b>{money(toBuy)}</b>b9a ma t9da
              </p>
              <p>
                <b>{money(Math.abs(left))}</b>
                {over ? "ghadi tfout" : "ghadi yb9a lik"}
              </p>
            </>
          ) : (
            <>
              <p>
                <b>{money(plan.total)}</b>t9edya kamla
              </p>
              <p>
                <b>{money(Math.abs(plan.remaining))}</b>
                {plan.withinBudget ? "b9aw lik" : "zaydin 3la l-budget"}
              </p>
              <p>
                <b>{money(plan.total / plan.days.length / request.people, 1)}</b>l wa7ed f nhar
              </p>
            </>
          )}
          <div className="gauge">
            <i style={{ width: share(started ? spent + request.otherCosts : plan.total + request.otherCosts) }} />
            {started && <i className="is-planned" style={{ width: share(toBuy) }} />}
          </div>
        </div>
      </section>

      {over && (
        <div className="alert" role="status">
          <div className="wrap">
            <span>
              {started
                ? `B had l-7sab ghadi tfout l-budget b ${money(missing)}.`
                : `L-menu kayfout l-budget b ${money(missing)}.`}
              {tooTight && (started ? " L-menu li ba9i rah b arkhas taman." : " Zid l-budget, wla n9es l7em f l-khtiyarat.")}
            </span>
            {started && canMakeCheaper && !tooTight && (
              <button className="button" type="button" disabled={busy} onClick={onMakeCheaper}>
                Rkhkhes simanat jayin
              </button>
            )}
            {!started && !tooTight && (
              <button className="button" type="button" onClick={onRebuild}>
                3awd 9ad l-menu
              </button>
            )}
            {(tooTight || (started && !canMakeCheaper)) && raise}
          </div>
        </div>
      )}
    </>
  );
};

export default Summary;
