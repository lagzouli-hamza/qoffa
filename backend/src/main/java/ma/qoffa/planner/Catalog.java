package ma.qoffa.planner;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Ingrédients et recettes connus, dans l'ordre d'affichage. */
public record Catalog(Map<String, Ingredient> ingredients, Map<String, Recipe> recipes) {

    public static Catalog of(List<Ingredient> ingredients, List<Recipe> recipes) {
        Map<String, Ingredient> ingredientsById = new LinkedHashMap<>();
        ingredients.forEach(ingredient -> ingredientsById.put(ingredient.id(), ingredient));
        Map<String, Recipe> recipesById = new LinkedHashMap<>();
        recipes.forEach(recipe -> recipesById.put(recipe.id(), recipe));
        return new Catalog(ingredientsById, recipesById);
    }

    public Ingredient ingredient(String id) {
        return ingredients.get(id);
    }

    public Recipe recipe(String id) {
        return recipes.get(id);
    }
}
