package ma.qoffa.planner;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class ShoppingCalculatorTest {

    private static final Ingredient TOMATO = new Ingredient("tomato", "Tomate", "kg", 0.5, Category.VEGETABLE, false);
    private static final Ingredient OIL = new Ingredient("oil", "Huile", "L", 1, Category.PANTRY, true);
    private static final Recipe SALAD = new Recipe("salad", "Salade", Set.of(Meal.LUNCH), 3, 10, Kind.OTHER, false,
            Map.of("tomato", 0.05, "oil", 0.01), List.of());

    private final ShoppingCalculator calculator =
            new ShoppingCalculator(Catalog.of(List.of(TOMATO, OIL), List.of(SALAD)), Map.of("tomato", 8.0, "oil", 20.0));

    @Test
    void roundsUpToWhatCanBeBought() {
        // 7 jours x 0,05 kg = 0,35 kg, vendu par 0,5 kg
        List<ShoppingList> lists = calculator.lists(menu(7), home(Set.of()));

        assertThat(lists.get(1).lines()).containsExactly(new ShoppingList.Line("tomato", 0.5, 4.0));
        assertThat(lists.get(0).lines()).containsExactly(new ShoppingList.Line("oil", 1.0, 20.0));
    }

    @Test
    void usesLeftoversTheFollowingWeek() {
        // 0,7 kg en deux semaines : 0,5 kg puis 0,5 kg ; le reste (0,3 kg) couvre presque la troisième
        List<ShoppingList> lists = calculator.lists(menu(21), home(Set.of()));

        double bought = lists.stream().flatMap(list -> list.lines().stream())
                .filter(line -> line.ingredientId().equals("tomato")).mapToDouble(ShoppingList.Line::quantity).sum();
        assertThat(bought).isEqualTo(1.5);
    }

    @Test
    void doesNotBuyWhatIsAlreadyAtHome() {
        assertThat(calculator.lists(menu(7), home(Set.of("oil"))).get(0).lines()).isEmpty();
    }

    private static List<Map<Meal, String>> menu(int days) {
        return Collections.nCopies(days, Map.of(Meal.LUNCH, "salad"));
    }

    private static Household home(Set<String> owned) {
        return new Household(1000, 1, LocalDate.of(2026, 12, 29), List.of(Meal.LUNCH), Set.of(), Map.of(), false,
                owned, 1);
    }
}
