package ma.qoffa.planner;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Ce que la famille demande.
 *
 * @param budget        budget du mois en dirhams, autres frais déjà retirés
 * @param weeklyMinimum nombre minimum de déjeuners par semaine pour un type de plat
 * @param owned         produits de réserve déjà à la maison
 * @param seed          change le menu proposé sans changer les règles
 */
public record Household(double budget, int people, LocalDate start, List<Meal> meals, Set<Kind> excluded,
                        Map<Kind, Integer> weeklyMinimum, boolean fruit, Set<String> owned, int seed) {

    public Household withBudget(double newBudget) {
        return new Household(newBudget, people, start, meals, excluded, weeklyMinimum, fruit, owned, seed);
    }
}
