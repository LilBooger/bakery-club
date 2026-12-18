# Freigabe-Checkliste für den öffentlichen Betrieb

Übernommen aus `BETRIEB.md` des zweiten Entwurfs („Baked-Club-Projekt“) und an dieses Repo angepasst.
Technische Maßnahmen stehen in [SECURITY_COMPLIANCE.md](SECURITY_COMPLIANCE.md).

Der Shop sammelt eine **unverbindliche Anfrage**. Er löst weder Zahlungen noch verbindliche Bestellungen aus.
Bei Umstellung auf verbindlichen Fernabsatz sind Vertragsschluss, Widerruf, Bestellübersicht und
Pflichtinformationen (§ 312j BGB) gesondert zu prüfen.

## Inhalte und Datenschutz

| Gegenstand | Vor dem Start klären |
| --- | --- |
| Anbieterkennzeichnung | Name, Rechtsform, Anschrift, Vertretung, E-Mail, Telefon in `frontend/src/lib/site.ts` eintragen. Register, Steuerkennungen und Verbraucherschlichtung prüfen. |
| Produkte | Sortiment, Endpreise und Verkaufseinheiten in `backend/src/main/resources/catalog.json` bestätigen. Je nach Angebot Grundpreis, Lieferkosten und Besteuerung prüfen. Zutaten und Allergene (LMIV) für jede Abgabeform verifizieren. |
| Fotos | Nutzungsrechte für Originalaufnahmen, Motive (z. B. Logos auf Motivtorten) und das Logo dokumentieren. Die freigestellten Shopfotos unter `frontend/public/img/shop/` sind KI-generierte **Beispielmotive** und sollten vor dem Start durch Fotos der echten Produkte ersetzt werden. |
| Datenfluss | Hosting, Mailanbieter, Unterauftragnehmer, Verarbeitungsorte und Auftragsverarbeitung dokumentieren und in die Datenschutzerklärung übernehmen. |
| Aufbewahrung | Fristen für Anfragen, Bilder, E-Mails, Logs und Backups festlegen. Löschung und Auskunft einmal durchspielen. |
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
