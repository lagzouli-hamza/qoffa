package ma.qoffa.catalog;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import ma.qoffa.planner.Catalog;
import ma.qoffa.planner.Category;
import ma.qoffa.planner.Ingredient;
import ma.qoffa.planner.Meal;
import ma.qoffa.planner.Recipe;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Lit le catalogue en base et calcule les prix d'une ville. */
@Service
@Transactional(readOnly = true)
public class CatalogService {

    private final CityRepository cities;
    private final IngredientRepository ingredients;
    private final RecipeRepository recipes;
    private final RegionPriceRepository regionPrices;

    CatalogService(CityRepository cities, IngredientRepository ingredients, RecipeRepository recipes,
                   RegionPriceRepository regionPrices) {
        this.cities = cities;
        this.ingredients = ingredients;
        this.recipes = recipes;
        this.regionPrices = regionPrices;
    }

    public List<CityEntity> cities() {
        return cities.findAllByOrderByPosition();
    }

    public Catalog catalog() {
        List<Ingredient> ingredientList = ingredients.findAllByOrderByPosition().stream()
                .map(i -> new Ingredient(i.getId(), i.getName(), i.getUnit(), i.getStep(), i.getCategory(), i.isPantry()))
                .toList();
        List<Recipe> recipeList = recipes.findAllByOrderByPosition().stream().map(CatalogService::toRecipe).toList();
        return Catalog.of(ingredientList, recipeList);
    }

    /**
     * Prix de chaque ingrédient dans une ville. Quelques légumes ont un prix relevé par région ;
     * leur écart avec la moyenne nationale sert à ajuster les autres légumes.
     */
    public Map<String, Price> prices(String cityName) {
        CityEntity city = cities.findById(cityName)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ville inconnue : " + cityName));
        RegionEntity region = city.getRegion();

        Map<String, Double> known = new HashMap<>();
        Map<String, Double> totals = new HashMap<>();
        for (RegionPriceEntity price : regionPrices.findAll()) {
            totals.merge(price.getRegionId(), price.getPrice(), Double::sum);
            if (price.getRegionId().equals(region.getId())) {
                known.put(price.getIngredientId(), price.getPrice());
            }
        }
        Set<String> referenceRegions = new HashSet<>();
        cities.findAll().stream().map(CityEntity::getRegion).filter(RegionEntity::isReferenceMarket)
                .forEach(reference -> referenceRegions.add(reference.getId()));
        double average = totals.entrySet().stream()
                .filter(entry -> !referenceRegions.contains(entry.getKey()))
                .mapToDouble(Map.Entry::getValue).average().orElseThrow();
        double ratio = region.isReferenceMarket() ? 1 : totals.get(region.getId()) / average;

        Map<String, Price> prices = new LinkedHashMap<>();
        for (IngredientEntity ingredient : ingredients.findAllByOrderByPosition()) {
            prices.put(ingredient.getId(), price(ingredient, known.get(ingredient.getId()), ratio));
        }
        return prices;
    }

    private static Price price(IngredientEntity ingredient, Double regional, double ratio) {
        if (regional != null) {
            return new Price(regional, PriceSource.REGION);
        }
        double amount = ingredient.getReferencePrice();
        if (ingredient.getCategory() == Category.VEGETABLE && ratio != 1) {
            amount = Math.round(amount * ratio * 2) / 2.0;
        }
        return new Price(amount, ingredient.getPriceSource());
    }

    private static Recipe toRecipe(RecipeEntity entity) {
        Set<Meal> meals = EnumSet.noneOf(Meal.class);
        if (entity.isBreakfast()) {
            meals.add(Meal.BREAKFAST);
        }
        if (entity.isLunch()) {
            meals.add(Meal.LUNCH);
        }
        if (entity.isDinner()) {
            meals.add(Meal.DINNER);
        }
        Map<String, Double> items = new LinkedHashMap<>();
        entity.getItems().forEach(item -> items.put(item.getIngredientId(), item.getQuantity()));
        return new Recipe(entity.getId(), entity.getName(), meals, entity.getQuality(), entity.getMinutes(),
                entity.getKind(), entity.isFestive(), items, new ArrayList<>(entity.getSteps()));
    }
}
