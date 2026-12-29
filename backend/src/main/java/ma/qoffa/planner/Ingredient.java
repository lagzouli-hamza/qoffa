package ma.qoffa.planner;

/**
 * @param step   plus petite quantité que l'on peut acheter (0,5 kg, 1 L...)
 * @param pantry vrai si le produit se garde et s'achète une seule fois par mois
 */
public record Ingredient(String id, String name, String unit, double step, Category category, boolean pantry) {
}
