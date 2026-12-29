package ma.qoffa.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "region")
public class RegionEntity {

    @Id
    private String id;

    private String name;

    private boolean referenceMarket;

    protected RegionEntity() {
        // requis par JPA
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public boolean isReferenceMarket() {
        return referenceMarket;
    }
}
