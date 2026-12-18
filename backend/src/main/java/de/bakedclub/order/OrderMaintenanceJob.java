package de.bakedclub.order;

import de.bakedclub.config.BakedClubProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.util.EnumSet;
import java.util.List;

/**
 * - Unbezahlte Bestellungen verfallen nach {@code checkout.pending-minutes}.
 * - Nicht zustande gekommene Bestellungen (verfallen, abgebrochen, Demo) werden nach
 *   {@code checkout.unpaid-retention-days} gelöscht (Speicherbegrenzung, Art. 5 Abs. 1 lit. e DSGVO).
 * - Bezahlte Bestellungen bleiben: handels- und steuerrechtliche Aufbewahrung (§ 147 AO, § 257 HGB).
 *   Die Löschung nach Ablauf der Fristen gehört in den Betriebsprozess (siehe docs/FREIGABE.md).
 */
@Component
public class OrderMaintenanceJob {

    private static final Logger log = LoggerFactory.getLogger(OrderMaintenanceJob.class);

    private final ShopOrderRepository repository;
    private final BakedClubProperties props;
    private final Clock clock;

    public OrderMaintenanceJob(ShopOrderRepository repository, BakedClubProperties props, Clock clock) {
        this.repository = repository;
        this.props = props;
        this.clock = clock;
    }

    @Scheduled(fixedDelay = 600_000, initialDelay = 60_000)
    @Transactional
    public void expirePending() {
        var cutoff = clock.instant().minus(Duration.ofMinutes(props.checkout().pendingMinutes()));
        List<ShopOrder> stale = repository.findByStatusAndCreatedAtBefore(ShopOrder.Status.PENDING_PAYMENT, cutoff);
        stale.forEach(o -> o.markUnpaid(ShopOrder.Status.EXPIRED));
        if (!stale.isEmpty()) {
            log.info("{} unbezahlte Bestellung(en) verfallen", stale.size());
        }
    }

    @Scheduled(cron = "0 45 3 * * *", zone = "Europe/Berlin")
    @Transactional
    public void deleteUnpaid() {
        var cutoff = clock.instant().minus(Duration.ofDays(props.checkout().unpaidRetentionDays()));
        List<ShopOrder> old = repository.findByStatusInAndCreatedAtBefore(
                EnumSet.of(ShopOrder.Status.EXPIRED, ShopOrder.Status.PAYMENT_FAILED, ShopOrder.Status.DEMO), cutoff);
        repository.deleteAll(old);
        if (!old.isEmpty()) {
            log.info("Löschfrist: {} nicht zustande gekommene Bestellung(en) entfernt", old.size());
        }
    }
}
