package ma.qoffa.catalog;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import ma.qoffa.planner.Catalog;
import ma.qoffa.planner.Category;
import ma.qoffa.planner.Recipe;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
class CatalogController {

    private final CatalogService service;

    CatalogController(CatalogService service) {
        this.service = service;
    }

    @GetMapping("/cities")
    List<CityView> cities() {
        return service.cities().stream()
                .map(city -> new CityView(city.getName(), city.getRegion().getName()))
                .toList();
    }

    @GetMapping("/catalog")
    CatalogView catalog(@RequestParam String city) {
        Map<String, Price> prices = service.prices(city);
        Catalog catalog = service.catalog();
        List<IngredientView> ingredients = catalog.ingredients().values().stream()
                .map(i -> new IngredientView(i.id(), i.name(), i.unit(), i.category(), i.pantry(),
                        prices.get(i.id()).amount(), prices.get(i.id()).source()))
                .toList();
        return new CatalogView(ingredients, catalog.recipes().values());
    }

    record CityView(String name, String region) {
    }

    record IngredientView(String id, String name, String unit, Category category, boolean pantry, double price,
                          PriceSource source) {
    }

    record CatalogView(List<IngredientView> ingredients, Collection<Recipe> recipes) {
    }
}
