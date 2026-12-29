package ma.qoffa.planner;

import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * @param quality de 1 à 6, départage les recettes à prix égal
 * @param festive plat du vendredi (couscous)
 * @param items   quantité par personne pour chaque ingrédient
 */
public record Recipe(String id, String name, Set<Meal> meals, int quality, int minutes, Kind kind,
                     boolean festive, Map<String, Double> items, List<String> steps) {
}
