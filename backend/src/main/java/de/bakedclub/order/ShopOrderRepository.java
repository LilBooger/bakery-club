package de.bakedclub.order;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShopOrderRepository extends JpaRepository<ShopOrder, UUID> {

    Optional<ShopOrder> findByPaymentSessionId(String paymentSessionId);

    List<ShopOrder> findByStatusAndCreatedAtBefore(ShopOrder.Status status, Instant cutoff);

    List<ShopOrder> findByStatusInAndCreatedAtBefore(Collection<ShopOrder.Status> statuses, Instant cutoff);
}
