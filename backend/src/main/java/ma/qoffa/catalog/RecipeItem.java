package ma.qoffa.catalog;

import jakarta.persistence.Embeddable;

@Embeddable
public class RecipeItem {

    private String ingredientId;

    private double quantity;

    protected RecipeItem() {
        // requis par JPA
    }

    public String getIngredientId() {
        return ingredientId;
    }

    public double getQuantity() {
        return quantity;
    }
}
