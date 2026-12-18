# baked club – Webshop (Mockup v0.1)

Webshop für **baked club** (ehemals Sisters & Dough): Sortiment mit Preisen auf den ersten Blick,
Box/Warenkorb, Galerie der Erfolgsgeschichten und ein Anfrageformular für Wunschtorten mit
sicherem Bild-Upload.

| Teil | Stack |
|---|---|
| `frontend/` | React 19, TypeScript, Vite 7, Tailwind CSS 4, shadcn/ui (Radix), lucide-react, selbst gehostete Fonts (Bagel Fat One, DM Sans) |
| `backend/` | Spring Boot 3.5, Java 21, Spring Security, JPA + Flyway (H2 dev / PostgreSQL prod) |
| `deploy/`, `Dockerfile`, `docker-compose.yml` | Caddy (TLS) → App → Postgres + ClamAV |

## Schnellstart (lokal)

```bash
# Backend (Port 8080) – ClamAV ist lokal deaktiviert
cd backend && mvn spring-boot:run

# Frontend (Port 5173, /api wird an 8080 weitergeleitet)
cd frontend && npm install && npm run dev
```

Nur die Oberfläche ohne Backend ansehen: `npm run build:demo && npm run preview`
(Sortiment aus `catalog.json`, Formularversand wird simuliert).

Tests: `cd backend && mvn test` · `cd frontend && npx tsc -b && npm test` – laufen bei jedem Push automatisch in GitHub Actions (inkl. Pentest-Suite und `npm audit`).

## Produktion

```bash
cp .env.example .env    # ausfüllen
docker compose up -d --build
```

## Architektur in Kürze

```
Browser ──HTTPS──▶ Caddy ──▶ Spring Boot
                              ├─ GET  /api/products   → catalog.json (einzige Preisquelle)
                              ├─ POST /api/inquiries  → RateLimit-Filter → Validierung
                              │                          → ClamAV → ImageSanitizer → Storage (0600, UUID)
                              │                          → DB → Mail an Bäckerei (ohne Anhänge)
                              └─ statisches Frontend (CSP: nur 'self')
RetentionJob (03:30): löscht Anfragen + Bilder nach 90 Tagen
```

- **Sortiment pflegen:** `backend/src/main/resources/catalog.json`. Das Frontend liest dieselbe Datei
  im Demo-Modus mit, es gibt also nur eine Quelle. Allergene im Zutatentext mit `**…**` markieren.
- **Stammdaten (Impressum etc.):** `frontend/src/lib/site.ts`.
- **Bilder:** `frontend/public/img/` – aus den Instagram-Screenshots zugeschnitten (Pfeile/Punkte entfernt),
  Metadaten entfernt, als WebP + JPEG in 480/832 px. Logo freigestellt in Creme und Burgund.

## Vor dem Livegang – Checkliste

- [ ] **Preise, Zutaten, Allergene** in `catalog.json` durch echte Rezepturen ersetzen (aktuell Beispieldaten!).
      Pflicht nach LMIV Art. 9 + 14: Angaben müssen *vor* der Bestellung verfügbar sein.
- [ ] Alle `[Platzhalter]` in `site.ts`, `Legal.tsx`, `.env` ersetzen.
- [ ] Impressum, Datenschutz, Bestellbedingungen **rechtlich prüfen lassen** (Entwürfe!).
- [ ] Gewerbe angemeldet + Registrierung bei der Lebensmittelüberwachung (Art. 6 VO (EG) 852/2004).
- [ ] Kleinunternehmer? → `smallBusiness: true` in `site.ts` (Preis-Hinweis nach § 19 UStG).
- [ ] AV-Verträge (Art. 28 DSGVO) mit Hoster und Mail-Provider, Verzeichnis von Verarbeitungstätigkeiten.
- [ ] Echte Produktfotos für Cookies/Brownies (derzeit eigene Illustrationen als Platzhalter).
- [ ] Biker-Torte: Das Club-Logo auf der Torte ist ein fremdes Zeichen – Einverständnis des Kunden/Clubs für die Galerie einholen oder Bild tauschen.
- [ ] Admin-Bereich zum Sichten der Anfragen/Bilder (bewusst noch nicht enthalten – braucht Login, MFA, CSRF).
- [ ] Online-Zahlung (falls gewünscht) über PSP (Stripe/PayPal/Mollie) – dann Button „zahlungspflichtig bestellen“ (§ 312j BGB).

Details zu Sicherheit, Normen und Datenschutz: [`docs/SECURITY_COMPLIANCE.md`](docs/SECURITY_COMPLIANCE.md)

## UI & Design-Skills

- Komponenten folgen dem shadcn/ui-Modell (`frontend/src/components/ui`, Konfiguration in `frontend/components.json`).
  Weitere Bausteine: `npx shadcn@latest add <name>` im Ordner `frontend/`.
- Markenfarben und Schriften liegen als Tokens in `frontend/src/styles/global.css` (`@theme`).
- Für KI-Agenten (Claude Code u. a.) liegen zwei Design-Skills unter `.claude/skills/`:
  - `ui-ux-pro-max` (nextlevelbuilder/ui-ux-pro-max-skill, MIT) – UX-Regeln, Paletten, Stack-Guidelines,
    z. B. `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "form validation" --domain ux`
  - `frontend-design` (anthropics/skills, Apache 2.0) – Leitlinien für eigenständiges, nicht-generisches Design

## Zusammenführung mit dem zweiten Entwurf

Aus dem Entwurf „Baked-Club-Projekt“ wurden übernommen: Sortimentskarten mit Plus-Button und Mengen-Badge,
Detail-Dialog mit Mengenwahl, Toast „… in der Box“, Galerie mit Originalfotos und „Als Vorlage anfragen“,
Bogenkanten, handgezeichnete Akzente, Scrollspy in der Navigation, Bildgrößen-Vorprüfung im Browser,
die Origin-Prüfung im Backend und die Freigabe-Checkliste ([docs/FREIGABE.md](docs/FREIGABE.md)).
Backend, Katalog (12 Produkte mit Allergenen) und Datenhaltung bleiben die dieses Repos.

- `frontend/public/img/galerie/` – Originalaufnahmen echter Bestellungen
- `frontend/public/img/shop/` – freigestellte **Beispielmotive** (KI-generiert), vor dem Start ersetzen
- `frontend/public/licenses/` – Lizenztexte gebündelter Bibliotheken und Schriften
