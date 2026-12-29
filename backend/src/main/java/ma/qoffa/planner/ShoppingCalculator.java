package ma.qoffa.planner;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Transforme un menu en listes de courses.
 *
 * Les quantités sont arrondies à ce que l'on peut vraiment acheter, et le reste
 * d'une semaine est utilisé la semaine suivante.
 */
public final class ShoppingCalculator {

    public static final double FRUIT_PER_PERSON = 0.15;
    private static final List<String> FRUITS = List.of("limoun", "banan", "teffa7");

    private final Catalog catalog;
    private final Map<String, Double> prices;

    public ShoppingCalculator(Catalog catalog, Map<String, Double> prices) {
        this.catalog = catalog;
        this.prices = prices;
    }

    public static String fruitOf(int day) {
        return FRUITS.get(day % FRUITS.size());
    }

    public double price(String ingredientId) {
        return prices.get(ingredientId);
    }

    /** Coût exact d'une recette pour une personne, sans arrondi d'achat. */
    public double unitCost(Recipe recipe) {
        double cost = 0;
        for (Map.Entry<String, Double> item : recipe.items().entrySet()) {
            cost += item.getValue() * price(item.getKey());
        }
        return cost;
    }

    public List<ShoppingList> lists(List<Map<Meal, String>> days, Household home) {
        int weeks = (int) Math.ceil(days.size() / 7.0);
        Map<String, Double> pantry = new LinkedHashMap<>();
        List<Map<String, Double>> weekly = new ArrayList<>();
        for (int week = 0; week < weeks; week++) {
            weekly.add(new LinkedHashMap<>());
        }

        for (int day = 0; day < days.size(); day++) {
            Map<String, Double> fresh = weekly.get(day / 7);
            for (Meal meal : home.meals()) {
                Recipe recipe = catalog.recipe(days.get(day).get(meal));
                recipe.items().forEach((id, quantity) -> {
                    Map<String, Double> target = catalog.ingredient(id).pantry() ? pantry : fresh;
                    target.merge(id, quantity * home.people(), Double::sum);
                });
            }
            if (home.fruit() && home.meals().contains(Meal.LUNCH)) {
                fresh.merge(fruitOf(day), FRUIT_PER_PERSON * home.people(), Double::sum);
            }
        }

        List<ShoppingList> lists = new ArrayList<>();
        pantry.keySet().removeAll(home.owned());
        Map<String, Double> bought = new LinkedHashMap<>();
        pantry.forEach((id, quantity) -> bought.put(id, roundUp(id, quantity)));
        lists.add(list(0, bought));

        Map<String, Double> leftovers = new HashMap<>();
        for (int week = 0; week < weeks; week++) {
            Map<String, Double> toBuy = new LinkedHashMap<>();
            weekly.get(week).forEach((id, needed) -> {
                double left = leftovers.getOrDefault(id, 0.0);
                double quantity = roundUp(id, needed - left);
                leftovers.put(id, left + quantity - needed);
                if (quantity > 0) {
                    toBuy.put(id, quantity);
                }
            });
            lists.add(list(week + 1, toBuy));
        }
        return lists;
    }

    public double total(List<Map<Meal, String>> days, Household home) {
        return lists(days, home).stream().mapToDouble(ShoppingList::cost).sum();
    }

    private double roundUp(String id, double quantity) {
        double step = catalog.ingredient(id).step();
        return Math.max(0, Math.ceil(quantity / step - 1e-6) * step);
    }

    private ShoppingList list(int week, Map<String, Double> quantities) {
        List<ShoppingList.Line> lines = new ArrayList<>();
        double cost = 0;
        for (Map.Entry<String, Double> entry : quantities.entrySet()) {
            double lineCost = entry.getValue() * price(entry.getKey());
            lines.add(new ShoppingList.Line(entry.getKey(), entry.getValue(), lineCost));
            cost += lineCost;
        }
        return new ShoppingList(week, lines, cost);
    }
}
