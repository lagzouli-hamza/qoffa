package ma.qoffa.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface IngredientRepository extends JpaRepository<IngredientEntity, String> {

    List<IngredientEntity> findAllByOrderByPosition();
}
