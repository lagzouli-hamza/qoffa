import type { Plan, PlanRequest } from "../api";
import { money } from "../labels";

type SummaryProps = {
  plan: Plan;
  request: PlanRequest;
  /** Vrai si même le menu le moins cher dépasse le budget. */
  tooTight: boolean;
  onRaiseBudget: (budget: number) => void;
  onRebuild: () => void;
};

const Summary = ({ plan, request, tooTight, onRaiseBudget, onRebuild }: SummaryProps) => {
  const spent = plan.total + request.otherCosts;
  const needed = Math.ceil(spent / 50) * 50;

  return (
    <>
      <section className="summary" aria-label="Moulakhas">
        <div className="wrap">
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
          <div className="gauge">
            <i style={{ width: `${Math.min(100, (spent / request.budget) * 100)}%` }} />
          </div>
        </div>
      </section>

      {!plan.withinBudget && (
        <div className="alert" role="status">
          <div className="wrap">
            <span>
              L-menu kayfout l-budget b {money(-plan.remaining)}.
              {tooTight && " Zid l-budget, wla n9es l7em f l-khtiyarat."}
            </span>
            {tooTight ? (
              <button className="button" type="button" onClick={() => onRaiseBudget(needed)}>
                Dir l-budget {money(needed)}
              </button>
            ) : (
              <button className="button" type="button" onClick={onRebuild}>
                3awd 9ad l-menu
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Summary;
