package ma.qoffa.plan;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/plans")
class PlanController {

    private final PlanService service;

    PlanController(PlanService service) {
        this.service = service;
    }

    /** Propose un menu pour 30 jours. */
    @PostMapping
    PlanResponse create(@Valid @RequestBody PlanRequest request) {
        return service.create(request);
    }

    /** Recalcule les courses d'un menu existant. */
    @PostMapping("/cost")
    PlanResponse cost(@Valid @RequestBody CostRequest request) {
        return service.cost(request);
    }

    /** Remplace des plats à venir par des plats moins chers. */
    @PostMapping("/cheaper")
    PlanResponse cheaper(@Valid @RequestBody CheaperRequest request) {
        return service.cheaper(request);
    }
}
