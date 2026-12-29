package ma.qoffa.plan;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import ma.qoffa.catalog.CatalogService;
import ma.qoffa.planner.Catalog;
import ma.qoffa.planner.Household;
import ma.qoffa.planner.Meal;
import ma.qoffa.planner.MealPlanner;
import ma.qoffa.planner.Recipe;
import ma.qoffa.planner.ShoppingCalculator;
import ma.qoffa.planner.ShoppingList;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
class PlanService {

    private final CatalogService catalogService;

    PlanService(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    PlanResponse create(PlanRequest request) {
        Household home = request.toHousehold();
        Catalog catalog = catalogService.catalog();
        ShoppingCalculator calculator = calculator(catalog, request);
        return respond(new MealPlanner(catalog, calculator).plan(home), home, catalog, calculator);
    }

    PlanResponse cost(CostRequest request) {
        Household home = request.request().toHousehold();
        Catalog catalog = catalogService.catalog();
        for (Map<Meal, String> day : request.days()) {
            for (Meal meal : home.meals()) {
                Recipe recipe = catalog.recipe(day.get(meal));
                if (recipe == null || !recipe.meals().contains(meal)) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recette invalide pour " + meal);
                }
            }
        }
        return respond(request.days(), home, catalog, calculator(catalog, request.request()));
    }

    private ShoppingCalculator calculator(Catalog catalog, PlanRequest request) {
        Map<String, Double> prices = new HashMap<>();
        catalogService.prices(request.city()).forEach((id, price) -> prices.put(id, price.amount()));
        request.prices().forEach((id, price) -> {
            if (catalog.ingredient(id) == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ingrédient inconnu : " + id);
            }
            prices.put(id, price);
        });
        return new ShoppingCalculator(catalog, prices);
    }

    private static PlanResponse respond(List<Map<Meal, String>> menu, Household home, Catalog catalog,
                                        ShoppingCalculator calculator) {
        boolean fruit = home.fruit() && home.meals().contains(Meal.LUNCH);
        List<PlanResponse.Day> days = new ArrayList<>();
        for (int day = 0; day < menu.size(); day++) {
            double cost = 0;
            for (Meal meal : home.meals()) {
                cost += calculator.unitCost(catalog.recipe(menu.get(day).get(meal))) * home.people();
            }
            String fruitId = fruit ? ShoppingCalculator.fruitOf(day) : null;
            if (fruit) {
                cost += ShoppingCalculator.FRUIT_PER_PERSON * home.people() * calculator.price(fruitId);
            }
            days.add(new PlanResponse.Day(home.start().plusDays(day), menu.get(day), fruitId, cost));
        }
        List<ShoppingList> shopping = calculator.lists(menu, home);
        double total = shopping.stream().mapToDouble(ShoppingList::cost).sum();
        double remaining = home.budget() - total;
        return new PlanResponse(days, shopping, total, remaining, remaining >= 0);
    }
}
