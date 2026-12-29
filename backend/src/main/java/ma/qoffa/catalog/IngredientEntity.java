package ma.qoffa.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import ma.qoffa.planner.Category;

@Entity
@Table(name = "ingredient")
public class IngredientEntity {

    @Id
    private String id;

    private String name;

    private String unit;

    private double step;

    @Enumerated(EnumType.STRING)
    private Category category;

    private boolean pantry;

    private double referencePrice;

    @Enumerated(EnumType.STRING)
    private PriceSource priceSource;

    private int position;

    protected IngredientEntity() {
        // requis par JPA
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getUnit() {
        return unit;
    }

    public double getStep() {
        return step;
    }

    public Category getCategory() {
        return category;
    }

    public boolean isPantry() {
        return pantry;
    }

    public double getReferencePrice() {
        return referencePrice;
    }

    public PriceSource getPriceSource() {
        return priceSource;
    }

    public int getPosition() {
        return position;
    }
}
