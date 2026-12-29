package ma.qoffa.catalog;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "city")
public class CityEntity {

    @Id
    private String name;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "region_id")
    private RegionEntity region;

    private int position;

    protected CityEntity() {
        // requis par JPA
    }

    public String getName() {
        return name;
    }

    public RegionEntity getRegion() {
        return region;
    }

    public int getPosition() {
        return position;
    }
}
