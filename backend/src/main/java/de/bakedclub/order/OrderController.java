package de.bakedclub.order;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class OrderController {

    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    /** Herkunftsprüfung und Rate-Limit greifen vorher (OriginCheckFilter, InquiryRateLimitFilter). */
    @PostMapping(path = "/api/orders", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, String>> create(@RequestBody @Valid OrderRequest order) {
        if (order.isBot()) {
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(Map.of("reference", "BO-RECEIVED"));
        }
        OrderService.Created created = service.create(order);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("reference", created.reference(), "checkoutUrl", created.checkoutUrl()));
    }
}
