package de.bakedclub.inquiry;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
public class InquiryController {

    private final InquiryService service;

    public InquiryController(InquiryService service) {
        this.service = service;
    }

    @PostMapping(path = "/api/inquiries", consumes = MediaType.MULTIPART_FORM_DATA_VALUE,
            produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, String>> create(
            @RequestPart("inquiry") @Valid InquiryRequest inquiry,
            @RequestPart(name = "files", required = false) List<MultipartFile> files) {
        // Rate-Limit greift vorher im InquiryRateLimitFilter.
        if (inquiry.isBot()) {
            // Bots bekommen eine scheinbar erfolgreiche Antwort, es wird nichts gespeichert.
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(Map.of("reference", "BC-RECEIVED"));
        }
        String reference = service.create(inquiry, files);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("reference", reference));
    }
}
