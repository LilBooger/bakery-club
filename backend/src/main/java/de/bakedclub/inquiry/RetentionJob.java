package de.bakedclub.inquiry;

import de.bakedclub.config.BakedClubProperties;
import de.bakedclub.upload.AttachmentStorage;
import de.bakedclub.web.RateLimiter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.util.List;

/**
 * Speicherbegrenzung nach Art. 5 Abs. 1 lit. e DSGVO: Anfragen inkl. Bilder werden nach
 * {@code bakedclub.retention-days} automatisch gelöscht. Aufträge, die steuerlich aufbewahrt
 * werden müssen, gehören in die Buchhaltung – nicht in diese Tabelle.
 */
@Component
public class RetentionJob {

    private static final Logger log = LoggerFactory.getLogger(RetentionJob.class);

    private final InquiryRepository repository;
    private final AttachmentStorage storage;
    private final RateLimiter rateLimiter;
    private final BakedClubProperties props;
    private final Clock clock;

    public RetentionJob(InquiryRepository repository, AttachmentStorage storage, RateLimiter rateLimiter,
                        BakedClubProperties props, Clock clock) {
        this.repository = repository;
        this.storage = storage;
        this.rateLimiter = rateLimiter;
        this.props = props;
        this.clock = clock;
    }

    @Scheduled(cron = "0 30 3 * * *", zone = "Europe/Berlin")
    @Transactional
    public void deleteExpired() {
        var cutoff = clock.instant().minus(Duration.ofDays(props.retentionDays()));
        List<Inquiry> expired = repository.findByCreatedAtBefore(cutoff);
        for (Inquiry i : expired) {
            i.getAttachments().forEach(a -> storage.delete(a.storageKey()));
            repository.delete(i);
        }
        if (!expired.isEmpty()) {
            log.info("Löschfrist: {} Anfrage(n) entfernt", expired.size());
        }
    }

    @Scheduled(fixedDelay = 600_000)
    public void purgeRateLimiter() {
        rateLimiter.purge();
    }
}
