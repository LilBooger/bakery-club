package de.bakedclub.catalog;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Collections;

/**
 * Sortiment aus catalog.json. Single source of truth für Preise:
 * Das Backend rechnet Warenkörbe immer selbst – Preise vom Client werden nie übernommen.
 */
@Service
public class CatalogService {

    private final Catalog catalog;

    public CatalogService(ObjectMapper mapper) {
        try (InputStream in = new ClassPathResource("catalog.json").getInputStream()) {
            Catalog c = mapper.readValue(in, Catalog.class);
            this.catalog = new Catalog(Collections.unmodifiableList(c.categories()), Collections.unmodifiableList(c.products()));
        } catch (IOException e) {
            throw new UncheckedIOException("catalog.json konnte nicht geladen werden", e);
        }
    }

    public Catalog catalog() {
        return catalog;
    }
}
