package ma.qoffa.catalog;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import ma.qoffa.planner.Kind;

@Entity
@Table(name = "recipe")
public class RecipeEntity {

    @Id
    private String id;

    private String name;

    private boolean breakfast;

    private boolean lunch;

    private boolean dinner;

    private int quality;

    private int minutes;

    @Enumerated(EnumType.STRING)
    private Kind kind;

    private boolean festive;

    private int position;

    @ElementCollection
    @CollectionTable(name = "recipe_item", joinColumns = @JoinColumn(name = "recipe_id"))
    @OrderColumn(name = "position")
    private List<RecipeItem> items = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "recipe_step", joinColumns = @JoinColumn(name = "recipe_id"))
    @OrderColumn(name = "position")
    @Column(name = "instruction")
    private List<String> steps = new ArrayList<>();

    protected RecipeEntity() {
        // requis par JPA
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public boolean isBreakfast() {
        return breakfast;
    }

    public boolean isLunch() {
        return lunch;
    }

    public boolean isDinner() {
        return dinner;
    }

    public int getQuality() {
        return quality;
    }

    public int getMinutes() {
        return minutes;
    }

    public Kind getKind() {
        return kind;
    }

    public boolean isFestive() {
        return festive;
    }

    public int getPosition() {
        return position;
    }

    public List<RecipeItem> getItems() {
        return items;
    }

    public List<String> getSteps() {
        return steps;
    }
}
