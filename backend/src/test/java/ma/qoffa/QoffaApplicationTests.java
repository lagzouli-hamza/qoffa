package ma.qoffa;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import ma.qoffa.catalog.CatalogService;
import ma.qoffa.planner.Catalog;
import ma.qoffa.planner.Household;
import ma.qoffa.planner.Kind;
import ma.qoffa.planner.Meal;
import ma.qoffa.planner.MealPlanner;
import ma.qoffa.planner.ShoppingCalculator;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

/** Démarre toute l'application, avec H2 ou MySQL selon les variables d'environnement. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class QoffaApplicationTests {

    private static final LocalDate START = LocalDate.of(2026, 12, 29);
    private static final List<Meal> ALL_MEALS = List.of(Meal.BREAKFAST, Meal.LUNCH, Meal.DINNER);
    private static final Map<Kind, Integer> MINIMUM = Map.of(Kind.RED_MEAT, 1, Kind.CHICKEN, 2, Kind.FISH, 1);

    @Autowired
    private CatalogService catalogService;

    @Value("${local.server.port}")
    private int port;

    @Test
    void menuStaysWithinBudgetAndKeepsTheWeeklyMinimum() {
        Catalog catalog = catalogService.catalog();
        ShoppingCalculator calculator = calculator(catalog, "Tanja");

        for (int budget : List.of(2000, 2500, 4000)) {
            Household home = home(budget, Set.of(), MINIMUM);
            List<Map<Meal, String>> menu = new MealPlanner(catalog, calculator).plan(home);

            assertThat(menu).hasSize(MealPlanner.DAYS);
            assertThat(calculator.total(menu, home)).isLessThanOrEqualTo(budget);
            for (int week = 0; week < 4; week++) {
                List<Kind> lunches = menu.subList(week * 7, week * 7 + 7).stream()
                        .map(day -> catalog.recipe(day.get(Meal.LUNCH)).kind()).toList();
                assertThat(lunches).contains(Kind.RED_MEAT, Kind.CHICKEN, Kind.FISH);
            }
        }
    }

    /** Résultat de référence du prototype : prévient si une modification change les menus sans le vouloir. */
    @Test
    void sameSeedGivesTheReferenceMenu() {
        Catalog catalog = catalogService.catalog();
        ShoppingCalculator calculator = calculator(catalog, "Tanja");
        Household home = home(2500, Set.of(), MINIMUM);

        List<Map<Meal, String>> menu = new MealPlanner(catalog, calculator).plan(home);

        assertThat(Math.round(calculator.total(menu, home))).isEqualTo(2452);
    }

    @Test
    void neverServesExcludedFood() {
        Catalog catalog = catalogService.catalog();
        Set<Kind> excluded = Set.of(Kind.RED_MEAT, Kind.FISH, Kind.EGG);

        List<Map<Meal, String>> menu = new MealPlanner(catalog, calculator(catalog, "Fes"))
                .plan(home(3000, excluded, MINIMUM));

        assertThat(menu).allSatisfy(day -> assertThat(day.values())
                .noneMatch(id -> excluded.contains(catalog.recipe(id).kind())));
    }

    @Test
    void servesCouscousOnFridaysWhenTheBudgetAllows() {
        Catalog catalog = catalogService.catalog();
        List<Map<Meal, String>> menu = new MealPlanner(catalog, calculator(catalog, "Rbat"))
                .plan(home(5000, Set.of(), MINIMUM));

        for (int day = 0; day < menu.size(); day++) {
            boolean friday = START.plusDays(day).getDayOfWeek() == DayOfWeek.FRIDAY;
            assertThat(catalog.recipe(menu.get(day).get(Meal.LUNCH)).festive()).isEqualTo(friday);
        }
    }

    @Test
    void cheaperMenuOnlyChangesTheDaysToCome() {
        Catalog catalog = catalogService.catalog();
        ShoppingCalculator calculator = calculator(catalog, "Tanja");
        MealPlanner planner = new MealPlanner(catalog, calculator);
        Household home = home(2500, Set.of(), MINIMUM);
        List<Map<Meal, String>> menu = planner.plan(home);
        double target = calculator.total(menu, home) - 150;

        List<Map<Meal, String>> cheaper = planner.cheaper(menu, home.withBudget(target), 7);

        assertThat(cheaper.subList(0, 7)).isEqualTo(menu.subList(0, 7));
        assertThat(calculator.total(cheaper, home)).isLessThanOrEqualTo(target);
        assertThat(cheaper.subList(7, 14)).extracting(day -> catalog.recipe(day.get(Meal.LUNCH)).kind())
                .contains(Kind.RED_MEAT, Kind.CHICKEN, Kind.FISH);
    }

    @Test
    void pricesDependOnTheCity() {
        assertThat(catalogService.prices("Tanja").get("matisha").amount()).isEqualTo(10);
        assertThat(catalogService.prices("Agadir").get("matisha").amount()).isEqualTo(7);
    }

    @Test
    void apiCreatesAPlan() throws Exception {
        HttpResponse<String> response = post("/api/plans", request("Tanja", 2500));

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("\"withinBudget\":true", "\"date\":\"2026-12-29\"", "\"LUNCH\":",
                "\"shopping\":[{\"week\":0,\"lines\":[{\"ingredientId\":");
    }

    @Test
    void apiRejectsInvalidRequests() throws Exception {
        assertThat(post("/api/plans", request("Tanja", 10)).statusCode()).isEqualTo(400);
        assertThat(post("/api/plans", request("Atlantis", 2500)).statusCode()).isEqualTo(404);
        assertThat(post("/api/plans/cheaper", "{\"fromDay\":7,\"saving\":100}").statusCode()).isEqualTo(400);
        assertThat(post("/api/plans/cost", "{\"request\":" + request("Tanja", 2500)
                + ",\"days\":[{\"BREAKFAST\":\"bid\",\"LUNCH\":\"unknown\",\"DINNER\":\"harira\"}]}").statusCode())
                .isEqualTo(400);
    }

    @Test
    void apiMakesAPlanCheaper() throws Exception {
        String day = "{\"BREAKFAST\":\"bid\",\"LUNCH\":\"%s\",\"DINNER\":\"harira\"}";
        String costly = catalogService.catalog().recipes().values().stream()
                .filter(recipe -> recipe.meals().contains(Meal.LUNCH) && recipe.kind() == Kind.RED_MEAT)
                .findFirst().orElseThrow().id();
        String days = String.join(",", Collections.nCopies(14, day.formatted(costly)));

        HttpResponse<String> response = post("/api/plans/cheaper", "{\"plan\":{\"request\":" + request("Tanja", 2500)
                + ",\"days\":[" + days + "]},\"fromDay\":7,\"saving\":50}");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body().split("\"" + costly + "\"", -1)).hasSizeBetween(8, 14);
    }

    private ShoppingCalculator calculator(Catalog catalog, String city) {
        Map<String, Double> prices = new HashMap<>();
        catalogService.prices(city).forEach((id, price) -> prices.put(id, price.amount()));
        return new ShoppingCalculator(catalog, prices);
    }

    private static Household home(double budget, Set<Kind> excluded, Map<Kind, Integer> minimum) {
        return new Household(budget, 4, START, ALL_MEALS, excluded, minimum, true, Set.of(), 7);
    }

    private static String request(String city, int budget) {
        return """
                {"budget": %d, "otherCosts": 0, "people": 4, "city": "%s", "startDate": "2026-12-29",
                 "meals": ["BREAKFAST", "LUNCH", "DINNER"], "excluded": [],
                 "weeklyMinimum": {"RED_MEAT": 1, "CHICKEN": 2, "FISH": 1},
                 "fruit": true, "owned": [], "prices": {}, "seed": 7}
                """.formatted(budget, city);
    }

    private HttpResponse<String> post(String path, String body) throws Exception {
        HttpRequest request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        try (HttpClient client = HttpClient.newHttpClient()) {
            return client.send(request, HttpResponse.BodyHandlers.ofString());
        }
    }
}
