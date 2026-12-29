package ma.qoffa.plan;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import ma.qoffa.planner.Household;
import ma.qoffa.planner.Kind;
import ma.qoffa.planner.Meal;

public record PlanRequest(
        @Min(200) @Max(30_000) double budget,
        @PositiveOrZero @Max(30_000) double otherCosts,
        @Min(1) @Max(12) int people,
        @NotBlank String city,
        @NotNull LocalDate startDate,
        @NotEmpty List<@NotNull Meal> meals,
        @NotNull Set<@NotNull Kind> excluded,
        @NotNull Map<@NotNull Kind, @NotNull @Min(0) @Max(6) Integer> weeklyMinimum,
        boolean fruit,
        @NotNull Set<@NotNull String> owned,
        @NotNull Map<@NotNull String, @NotNull @PositiveOrZero @Max(10_000) Double> prices,
        int seed) {

    Household toHousehold() {
        return new Household(budget - otherCosts, people, startDate, meals.stream().distinct().sorted().toList(),
                excluded, weeklyMinimum, fruit, owned, seed);
    }
}
