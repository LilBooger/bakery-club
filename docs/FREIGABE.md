# Freigabe-Checkliste für den öffentlichen Betrieb

Übernommen aus `BETRIEB.md` des zweiten Entwurfs („Baked-Club-Projekt“) und an dieses Repo angepasst.
Technische Maßnahmen stehen in [SECURITY_COMPLIANCE.md](SECURITY_COMPLIANCE.md).

Der Shop hat zwei Wege:
- **Sortiment** (Cookies, Brownies, Cupcakes, Kuchen): verbindliche Bestellung mit Online-Zahlung über Stripe.
- **Wunschtorten**: unverbindliche Anfrage über das Formular, Angebot per E-Mail.

Umgesetzt für den Fernabsatz: Button „Zahlungspflichtig bestellen“ mit Zusammenfassung, Gesamtpreis und
Lieferkosten direkt darüber (§ 312j BGB), Hinweis auf das fehlende Widerrufsrecht bei schnell verderblichen
Lebensmitteln (§ 312g Abs. 2 Nr. 2 BGB), Bestell- und Lieferbedingungen, Datenschutzhinweis zu Stripe.
**Vor dem Start juristisch prüfen lassen** (Händlerbund, IHK oder Fachanwalt für IT-Recht).

## Stripe einrichten (Testmodus → Echtbetrieb)

1. Konto auf stripe.com anlegen (Unternehmensdaten der Bäckerei). Im Dashboard bleibt zunächst der **Testmodus** aktiv.
2. *Entwickler → API-Schlüssel*: den **geheimen Schlüssel** (`sk_test_…`) als `STRIPE_SECRET_KEY` in die `.env`.
   Besser: einen **eingeschränkten Schlüssel** (`rk_test_…`) nur mit Schreibrecht auf „Checkout Sessions“.
3. *Entwickler → Webhooks → Endpunkt hinzufügen*: `https://<eure-domain>/api/payments/stripe/webhook`
   mit den Ereignissen `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, `checkout.session.expired`.
   Das **Signing Secret** (`whsec_…`) als `STRIPE_WEBHOOK_SECRET` in die `.env`.
4. *Einstellungen → Zahlungsmethoden*: gewünschte Methoden aktivieren (Karte, Apple/Google Pay, Klarna, PayPal …).
   Die Kasse zeigt automatisch alle aktivierten Methoden.
5. Testen mit Testkarte `4242 4242 4242 4242`, beliebiges Datum in der Zukunft, beliebige Prüfziffer.
   Danach muss die Bestellung in der Datenbank den Status `PAID` haben und die Bäckerei eine Mail bekommen.
6. Echtbetrieb: Konto verifizieren, Live-Schlüssel (`sk_live_…`/`rk_live_…`) und einen Live-Webhook anlegen,
   in der `.env` austauschen, Container neu starten.

Lokal ohne Stripe läuft der **Demo-Modus** (`bakedclub.payment.provider=demo`): Es wird nichts abgebucht.
In Produktion (`SPRING_PROFILES_ACTIVE=prod`) startet die Anwendung ohne Stripe-Schlüssel gar nicht erst.

## Inhalte und Datenschutz

| Gegenstand | Vor dem Start klären |
| --- | --- |
| Anbieterkennzeichnung | Name, Rechtsform, Anschrift, Vertretung, E-Mail, Telefon in `frontend/src/lib/site.ts` eintragen. Register, Steuerkennungen und Verbraucherschlichtung prüfen. |
| Lieferung | Liefergebühr (`bakedclub.checkout.delivery-fee-cents`, Standard 5 €) und Liefergebiet (`delivery-zip-prefixes`, Standard 414 = Neuss) in `application.yml` **und** `frontend/src/lib/site.ts` festlegen. Stornoregel in den Bestellbedingungen eintragen. |
| Produkte | Sortiment, Endpreise und Verkaufseinheiten in `backend/src/main/resources/catalog.json` bestätigen. Je nach Angebot Grundpreis, Lieferkosten und Besteuerung prüfen. Zutaten und Allergene (LMIV) für jede Abgabeform verifizieren. |
| Fotos | Nutzungsrechte für Originalaufnahmen, Motive (z. B. Logos auf Motivtorten) und das Logo dokumentieren. Die freigestellten Shopfotos unter `frontend/public/img/shop/` sind KI-generierte **Beispielmotive** und sollten vor dem Start durch Fotos der echten Produkte ersetzt werden. |
| Datenfluss | Hosting, Mailanbieter, Unterauftragnehmer, Verarbeitungsorte und Auftragsverarbeitung dokumentieren und in die Datenschutzerklärung übernehmen. |
| Aufbewahrung | Bezahlte Bestellungen bleiben für die Buchhaltung gespeichert (§ 147 AO, § 257 HGB) – Löschung nach Ablauf der Fristen organisatorisch regeln. Nicht abgeschlossene Bestellungen löscht die Anwendung nach 30 Tagen. Fristen für Anfragen, Bilder, E-Mails, Logs und Backups festlegen. Löschung und Auskunft einmal durchspielen. |
| Endgeräte | Keine Cookies, kein Tracking, keine externen Schriftserver. Neue Dienste vor Freigabe auf Datenzugriffe prüfen. |
| Bedienbarkeit | Tastatur, Kontrast, Screenreader, Zoom, Fehlermeldungen und kleine Displays im Zielhosting prüfen. Anwendbarkeit des BFSG klären. |

## Vor dem Start testen

- Sauberer Upload, EICAR-Testsignatur, ClamAV-Ausfall (muss ablehnen), SMTP-Fehler – in einer isolierten Umgebung.
- Formular von der echten Domain absenden (Origin-Prüfung) und einmal von einer fremden Origin (muss 403 liefern).
- Restrisiken, Verantwortliche, Prüftermine und einen Meldeweg für Sicherheitsvorfälle dokumentieren.
- Umgang mit versehentlich eingesandten Gesundheitsdaten, Gesichtern und fremden Bildern festlegen.

## Quellen

- [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html)
- [DSGVO, insbesondere Art. 5, 6, 13, 28 und 32](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32016R0679)
- [§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html)
- [§ 3 PAngV](https://www.gesetze-im-internet.de/pangv_2022/__3.html)
- [LMIV, insbesondere Art. 9, 14 und 44](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32011R1169)
- [§ 312j BGB](https://www.gesetze-im-internet.de/bgb/__312j.html)
- [ISO/IEC 27001](https://www.iso.org/standard/27001)
- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
