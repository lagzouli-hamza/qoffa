package ma.qoffa.planner;

import java.util.List;

/** Une liste de courses : la réserve du mois (week = 0) ou une semaine (1, 2, 3...). */
public record ShoppingList(int week, List<Line> lines, double cost) {

    public record Line(String ingredientId, double quantity, double cost) {
    }
}
