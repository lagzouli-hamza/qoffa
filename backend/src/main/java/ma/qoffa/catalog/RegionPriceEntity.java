package ma.qoffa.catalog;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.util.Objects;

@Entity
@Table(name = "region_price")
public class RegionPriceEntity {

    @EmbeddedId
    private Key id;

    private double price;

    protected RegionPriceEntity() {
        // requis par JPA
    }

    public String getRegionId() {
        return id.regionId;
    }

    public String getIngredientId() {
        return id.ingredientId;
    }

    public double getPrice() {
        return price;
    }

    @Embeddable
    public static class Key implements Serializable {

        private String regionId;

        private String ingredientId;

        protected Key() {
            // requis par JPA
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof Key key
                    && Objects.equals(regionId, key.regionId)
                    && Objects.equals(ingredientId, key.ingredientId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(regionId, ingredientId);
        }
    }
}
