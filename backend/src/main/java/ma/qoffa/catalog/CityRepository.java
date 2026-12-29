package ma.qoffa.catalog;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface CityRepository extends JpaRepository<CityEntity, String> {

    List<CityEntity> findAllByOrderByPosition();
}
