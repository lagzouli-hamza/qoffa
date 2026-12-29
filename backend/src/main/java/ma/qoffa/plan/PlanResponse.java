package ma.qoffa.plan;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import ma.qoffa.planner.Meal;
import ma.qoffa.planner.ShoppingList;

/**
 * @param remaining    ce qui reste du budget, négatif si le menu le dépasse
 * @param withinBudget faux quand même le menu le moins cher dépasse le budget
 */
public record PlanResponse(List<Day> days, List<ShoppingList> shopping, double total, double remaining,
                           boolean withinBudget) {

    public record Day(LocalDate date, Map<Meal, String> meals, String fruitId, double cost) {
    }
}
