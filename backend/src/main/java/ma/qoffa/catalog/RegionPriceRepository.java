package ma.qoffa.catalog;

import org.springframework.data.jpa.repository.JpaRepository;

interface RegionPriceRepository extends JpaRepository<RegionPriceEntity, RegionPriceEntity.Key> {
}
