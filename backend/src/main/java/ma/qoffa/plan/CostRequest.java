package ma.qoffa.plan;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import ma.qoffa.planner.Meal;

/** Un menu déjà choisi, à recalculer après un changement de recette ou de prix. */
public record CostRequest(
        @NotNull @Valid PlanRequest request,
        @NotEmpty @Size(max = 31) List<@NotNull Map<Meal, String>> days) {
}
