package ma.qoffa.plan;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * Un menu à alléger quand la famille a dépensé plus que prévu.
 *
 * @param fromDay premier jour que l'on peut changer
 * @param saving  somme à économiser sur les courses, en dirhams
 */
public record CheaperRequest(
        @NotNull @Valid CostRequest plan,
        @Min(0) @Max(30) int fromDay,
        @Positive @Max(30_000) double saving) {
}
