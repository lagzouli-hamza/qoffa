package ma.qoffa.planner;

import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Construit le menu du mois en deux temps :
 *
 * 1. pour chaque repas, choisir la meilleure recette (qualité et variété) sans regarder le prix ;
 * 2. tant que les courses dépassent le budget, faire l'échange qui économise le plus
 *    en abîmant le moins le menu.
 */
public final class MealPlanner {

    public static final int DAYS = 30;
    private static final int MAX_SWAPS = 400;
    private static final double MIN_SAVING = 0.15;

    private final Catalog catalog;
    private final ShoppingCalculator shopping;

    public MealPlanner(Catalog catalog, ShoppingCalculator shopping) {
        this.catalog = catalog;
        this.shopping = shopping;
    }

    public List<Map<Meal, String>> plan(Household home) {
        Map<Integer, Kind> reserved = reserveLunches(home);
        List<Map<Meal, String>> days = bestMenu(home, reserved);
        reduceCost(days, home, reserved, 0);
        return days;
    }

    /**
     * Rend un menu existant moins cher sans toucher aux jours déjà passés ou achetés.
     *
     * @param home    avec pour budget le total à ne plus dépasser
     * @param fromDay premier jour que l'on peut changer
     */
    public List<Map<Meal, String>> cheaper(List<Map<Meal, String>> menu, Household home, int fromDay) {
        List<Map<Meal, String>> days = new ArrayList<>();
        menu.forEach(day -> days.add(new EnumMap<>(day)));
        reduceCost(days, home, reserveLunches(home), fromDay);
        return days;
    }

    private List<Map<Meal, String>> bestMenu(Household home, Map<Integer, Kind> reserved) {
        List<Map<Meal, String>> days = new ArrayList<>();
        for (int day = 0; day < DAYS; day++) {
            days.add(new EnumMap<>(Meal.class));
        }
        SeededRandom random = new SeededRandom(home.seed());
        for (int day = 0; day < DAYS; day++) {
            for (Meal meal : home.meals()) {
                String best = null;
                double bestScore = Double.NEGATIVE_INFINITY;
                for (Recipe recipe : candidates(home, reserved, day, meal)) {
                    double score = score(days, home, day, meal, recipe) + random.next() * 3;
                    if (score > bestScore) {
                        bestScore = score;
                        best = recipe.id();
                    }
                }
                days.get(day).put(meal, best);
            }
        }
        return days;
    }

    private void reduceCost(List<Map<Meal, String>> days, Household home, Map<Integer, Kind> reserved, int fromDay) {
        Map<String, Double> costs = new HashMap<>();
        catalog.recipes().values().forEach(recipe -> costs.put(recipe.id(), shopping.unitCost(recipe)));

        for (int swaps = 0; swaps < MAX_SWAPS && shopping.total(days, home) > home.budget(); swaps++) {
            int bestDay = -1;
            Meal bestMeal = null;
            String bestRecipe = null;
            double bestValue = 0;
            for (int day = fromDay; day < days.size(); day++) {
                for (Meal meal : home.meals()) {
                    Recipe current = catalog.recipe(days.get(day).get(meal));
                    double currentScore = score(days, home, day, meal, current);
                    for (Recipe other : candidates(home, reserved, day, meal)) {
                        double saving = costs.get(current.id()) - costs.get(other.id());
                        if (saving < MIN_SAVING) {
                            continue;
                        }
                        double loss = Math.max(0, currentScore - score(days, home, day, meal, other));
                        double value = saving / (1.2 + loss);
                        if (value > bestValue) {
                            bestValue = value;
                            bestDay = day;
                            bestMeal = meal;
                            bestRecipe = other.id();
                        }
                    }
                }
            }
            if (bestRecipe == null) {
                return; // le menu est déjà au prix le plus bas
            }
            days.get(bestDay).put(bestMeal, bestRecipe);
        }
    }

    /** Réserve des déjeuners pour la viande, le poulet et le poisson demandés chaque semaine. */
    private Map<Integer, Kind> reserveLunches(Household home) {
        Map<Integer, Kind> reserved = new HashMap<>();
        if (!home.meals().contains(Meal.LUNCH)) {
            return reserved;
        }
        for (int week = 0; week < DAYS / 7; week++) {
            List<Integer> free = new ArrayList<>();
            for (int day = week * 7; day < week * 7 + 7; day++) {
                if (!isFriday(home, day)) {
                    free.add(day);
                }
            }
            free.sort(Comparator.comparingInt(day -> (day * 37 + home.seed() * 5) % 13));
            for (Kind kind : List.of(Kind.RED_MEAT, Kind.CHICKEN, Kind.FISH)) {
                int wanted = home.excluded().contains(kind) ? 0 : home.weeklyMinimum().getOrDefault(kind, 0);
                for (int count = 0; count < wanted && !free.isEmpty(); count++) {
                    reserved.put(free.remove(0), kind);
                }
            }
        }
        return reserved;
    }

    private List<Recipe> candidates(Household home, Map<Integer, Kind> reserved, int day, Meal meal) {
        Kind kind = meal == Meal.LUNCH ? reserved.get(day) : null;
        List<Recipe> result = new ArrayList<>();
        for (Recipe recipe : catalog.recipes().values()) {
            boolean allowed = recipe.meals().contains(meal) && !home.excluded().contains(recipe.kind());
            boolean matches = kind == null || (recipe.kind() == kind && !recipe.festive());
            if (allowed && matches) {
                result.add(recipe);
            }
        }
        return result;
    }

    /** Note d'une recette à cette place : sa qualité, moins les répétitions autour d'elle. */
    private double score(List<Map<Meal, String>> days, Household home, int day, Meal meal, Recipe recipe) {
        double score = recipe.quality() * 2;
        if (meal == Meal.LUNCH && recipe.festive()) {
            score += isFriday(home, day) ? 14 : -10;
        }
        for (int other = Math.max(0, day - 7); other <= Math.min(days.size() - 1, day + 7); other++) {
            int gap = Math.abs(other - day);
            for (Meal otherMeal : home.meals()) {
                String otherId = days.get(other).get(otherMeal);
                if (otherId == null || (other == day && otherMeal == meal)) {
                    continue;
                }
                if (otherId.equals(recipe.id())) {
                    score -= meal == Meal.BREAKFAST
                            ? (gap < 2 ? 7 : gap < 4 ? 2 : 0.6)
                            : (gap < 3 ? 11 : gap < 7 ? 5 : 1.5);
                } else if (meal != Meal.BREAKFAST && otherMeal != Meal.BREAKFAST && recipe.kind() != Kind.OTHER
                        && catalog.recipe(otherId).kind() == recipe.kind()) {
                    score -= gap == 0 ? 4 : gap == 1 ? 2.5 : 0;
                }
            }
        }
        return score;
    }

    private static boolean isFriday(Household home, int day) {
        return home.start().plusDays(day).getDayOfWeek() == DayOfWeek.FRIDAY;
    }
}
