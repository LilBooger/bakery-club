# Sicherheit, Normen & Datenschutz

> Stand: Mockup v0.1. Das Projekt ist an den genannten Normen **ausgerichtet** – eine Zertifizierung
> (z. B. ISO/IEC 27001) betrifft die Organisation, nicht den Code, und ist damit nicht verbunden.

## 1. Datei-Uploads (Referenzbilder) – Risiken & Gegenmaßnahmen

Uploads sind die größte Angriffsfläche des Shops. Umsetzung nach OWASP File Upload Cheat Sheet,
mehrstufig („defense in depth“):

| Risiko | Maßnahme | Ort |
|---|---|---|
| Schadsoftware / Makros | ClamAV-Scan der Originaldatei, **fail-closed** (Scanner weg = kein Upload) | `ClamAvScanner` |
| Falscher Dateityp (`.php` als `.jpg`) | Erkennung nur über Magic Bytes; Dateiname/Content-Type des Clients werden ignoriert. Erlaubt: JPEG, PNG, WebP | `ImageSanitizer.sniff` |
| Polyglot-Dateien (JPEG + HTML/ZIP) | Vollständiges Dekodieren und **Neu-Encoding** der Pixel – angehängte Daten gehen verloren | `ImageSanitizer` |
| Dekompressionsbombe / Pixel-Flood | Abmessungen aus dem Header prüfen, *bevor* dekodiert wird (max. 6000 px / 16 MP; zusätzlich Vorprüfung im Browser) | `ImageSanitizer.decodeSafely` |
| Metadaten (GPS, Kamera, Name) | Werden beim Neu-Encoding verworfen (Datenschutz!) | `ImageSanitizer.encode` |
| Animierte/mehrseitige Dateien | Abgelehnt | `ImageSanitizer` |
| DoS über Größe/Anzahl | 5 MB/Datei, 16 MB/Request, max. 3 Dateien, Caddy-Limit 17 MB, Rate-Limit 5/10 min pro IP **vor** dem Parsen | `application.yml`, `InquiryRateLimitFilter`, `Caddyfile` |
| Path Traversal / Überschreiben | Zufälliger UUID-Name + feste Endung, Pfad-Normalisierung, `CREATE_NEW` | `AttachmentStorage` |
| Ausführung / Abruf durch Dritte | Ablage außerhalb des Web-Roots, Rechte `0600`, **kein** öffentlicher Endpoint | `AttachmentStorage`, `SecurityConfig` |
| Weiterverbreitung | Bilder werden nicht per E-Mail verschickt | `NotificationService` |
| Speicher ohne Ende | Automatische Löschung nach 90 Tagen | `RetentionJob` |

Tests: `ImageSanitizerTest` (Fake-Bild, leer/zu groß, abgeschnitten, Pixel-Flood, Metadaten, Polyglot,
Transparenz), `AttachmentStorageTest` (Rechte, Traversal), `InquiryControllerTest` (End-to-End).

## 2. Weitere Web-Sicherheit (OWASP Top 10 / ASVS Level 1)

- **Security-Header:** strikte CSP (nur `'self'`), HSTS, `X-Content-Type-Options: nosniff`,
  `frame-ancestors 'none'`, Referrer-Policy, Permissions-Policy, COOP/CORP.
- **Eingaben:** Bean Validation mit Whitelist-Enums, Längen- und Formatgrenzen; Ausgabe in React (kein `dangerouslySetInnerHTML`).
- **Preismanipulation:** Server berechnet Warenkorb ausschließlich aus `catalog.json`.
- **Spam:** Honeypot-Feld + Rate-Limit (kein CAPTCHA eines Drittanbieters nötig).
- **Fehler:** Problem Details (RFC 9457) ohne Stacktraces; keine personenbezogenen Daten in Logs (nur Referenz).
- **Least Privilege:** `/api/**` und `/actuator/**` standardmäßig gesperrt, nur Health offen; Container als Non-Root,
  `read_only`, `cap_drop: ALL`, DB und ClamAV nur im internen Netz.
- **Geheimnisse:** nur über Umgebungsvariablen (`.env`, nicht im Git).
- **CSRF:** API ist zustandslos ohne Cookies. Bei einem späteren Admin-Login mit Session → CSRF aktivieren.
- **Herkunftsprüfung:** `POST /api/inquiries` verlangt einen `Origin`-Header aus `bakedclub.allowed-origins` oder die eigene Origin (`OriginCheckFilter`, vor Rate-Limit und Multipart-Parsing). So können fremde Seiten das Formular nicht über die Browser ihrer Besucher absenden und das IP-basierte Rate-Limit nicht auf viele IPs verteilen. Ersetzt keinen Bot-Schutz.

## 3. Zuordnung zu ISO/IEC 27001:2022 Anhang A (technische Controls)

| Control | Umsetzung |
|---|---|
| 5.34 Datenschutz & Schutz personenbezogener Daten | DSGVO-Maßnahmen, siehe Abschnitt 4 |
| 8.3 Beschränkung des Informationszugriffs | Uploads nicht öffentlich, `denyAll` für interne Endpoints |
| 8.7 Schutz vor Schadsoftware | ClamAV fail-closed, Neu-Encoding |
| 8.10 Löschung von Informationen | `RetentionJob` (90 Tage), Aufräumen bei Fehlern |
| 8.11 Datenmaskierung / -minimierung | Metadaten-Stripping, keine IP-Speicherung, keine PII in Logs |
| 8.12 Verhinderung von Datenabfluss | keine Drittanbieter-Einbindungen, Bilder nicht per Mail |
| 8.15 Protokollierung | Upload-Hash (SHA-256) + Referenz, Access-Log 14 Tage |
| 8.20 / 8.22 Netzwerksicherheit & -trennung | internes Docker-Netz für DB/ClamAV |
| 8.24 Kryptografie | TLS via Caddy, HSTS; Volume-Verschlüsselung at rest empfohlen |
| 8.25 / 8.28 Sichere Entwicklung / sicheres Coding | Validierung, Tests für Sicherheitsfälle, Dependency-Updates (Dependabot/Renovate empfohlen) |
| 8.26 Anforderungen an Anwendungssicherheit | dieses Dokument |

Organisatorische Controls (Rollen, Backups, Notfallplan, Schulung) sind nicht Teil des Codes.

## 4. DSGVO / TDDDG / DDG

- **Keine Cookies, kein Tracking, keine Drittanbieter** → kein Cookie-Banner nötig. Warenkorb im
  `sessionStorage` ist technisch notwendig (§ 25 Abs. 2 Nr. 2 TDDDG).
- **Schriften lokal** gebündelt (kein Google-Fonts-Abruf).
- **Instagram nur als Link**, kein Embed.
- **Rechtsgrundlage Formular:** Art. 6 Abs. 1 lit. b DSGVO (vorvertraglich); Pflichtfelder minimal.
- **Speicherbegrenzung:** 90 Tage automatisch; Access-Logs 14 Tage.
- **Impressum** nach § 5 DDG; Hinweis nach § 36 VSBG. Der frühere Link zur EU-OS-Plattform entfällt seit 20.07.2025 und ist bewusst nicht enthalten.
- **Kein Widerrufsrecht** bei verderblicher bzw. individuell angefertigter Ware (§ 312g Abs. 2 Nr. 1, 2 BGB) – in den Bestellbedingungen erklärt.
- **Button-Lösung:** Formular erzeugt nur eine *unverbindliche* Anfrage („Unverbindlich anfragen“).
  Wird später direkt verbindlich bestellt, muss der Button „zahlungspflichtig bestellen“ heißen (§ 312j Abs. 3 BGB).

## 5. Lebensmittelrecht (LMIV)

Pro Produkt: Bezeichnung, Zutatenverzeichnis mit hervorgehobenen Allergenen und Allergen-Liste
vor der Bestellung abrufbar (Art. 9, 14, 21 LMIV); Übersichtstabelle aller 14 Hauptallergene unter
`#/allergene`. **Die aktuellen Angaben sind Beispieldaten.**

## 6. Barrierefreiheit (WCAG 2.2 AA / EN 301 549)

Skip-Link, semantische Landmarks, echte `<label>`s, Fehlermeldungen per `aria-invalid`/`aria-describedby`,
Fokus auf erstes fehlerhaftes Feld, native `<dialog>` (Fokusfalle, ESC), Tastaturbedienung der Galerie,
sichtbarer Fokus, Kontraste Creme/Burgund > 12:1, `prefers-reduced-motion` stoppt das Laufband.
Das Barrierefreiheitsstärkungsgesetz (BFSG) gilt seit 28.06.2025 für Online-Shops; Kleinstunternehmen,
die Dienstleistungen anbieten, sind ausgenommen – gute Praxis ist es trotzdem.
Empfehlung: vor Livegang mit axe DevTools und einem Screenreader (NVDA/VoiceOver) prüfen.
