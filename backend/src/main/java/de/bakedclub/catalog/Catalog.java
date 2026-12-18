package de.bakedclub.catalog;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;
import java.util.Optional;

@JsonIgnoreProperties(ignoreUnknown = true)
public record Catalog(List<Category> categories, List<Product> products) {

    public record Category(String id, String label) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Product(
            String id,
            String category,
            String name,
            String description,
            int priceCents,
            String unit,
            boolean fromPrice,
            boolean orderable,
            String badge,
            String illustration,
            /** Freigestelltes Produktfoto (WebP mit Transparenz) für die Sortimentskarte */
            String photo,
            String image,
            List<String> allergens,
            String ingredients
    ) {}

    public Optional<Product> find(String id) {
        return products.stream().filter(p -> p.id().equals(id)).findFirst();
    }
}
