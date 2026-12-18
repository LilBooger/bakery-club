import type { ReactNode } from 'react';
import { ArrowLeftIcon } from 'lucide-react';
import type { Catalog } from '../lib/types';
import type { Page } from '../lib/route';
import { SITE, formatPrice } from '../lib/site';
import { ALLERGENS } from '../lib/allergens';

/*
 * ENTWURF – Texte vor dem Livegang rechtlich prüfen lassen
 * (z. B. IHK, Händlerbund, Fachanwalt für IT-Recht) und alle [Platzhalter] ersetzen.
 */

function Shell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-labelledby="legal-title" className="py-[clamp(3rem,6vw,5rem)]">
      <div className="narrow prose-legal">
        <a href="#top" className="mb-6 inline-flex min-h-11 items-center gap-1.5 font-bold text-burgundy">
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Zurück zur Startseite
        </a>
        <h1 id="legal-title" className="mb-4 text-[clamp(2.2rem,5vw,3.4rem)] text-burgundy">{title}</h1>
        {children}
      </div>
    </section>
  );
}

function Impressum() {
  return (
    <Shell title="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        {SITE.legalName}<br />
        {SITE.street}<br />
        {SITE.zipCity}
      </p>
      <p>Vertreten durch die Gesellschafterinnen: {SITE.owners.join(', ')}</p>
      <h2>Kontakt</h2>
      <p>
        Telefon: {SITE.phone}<br />
        E-Mail: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </p>
      {SITE.vatId && (
        <>
          <h2>Umsatzsteuer-ID</h2>
          <p>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: {SITE.vatId}</p>
        </>
      )}
      <h2>Lebensmittelrechtliche Registrierung</h2>
      <p>Registriert als Lebensmittelunternehmen bei: {SITE.foodAuthority}</p>
      <h2>Verbraucherstreitbeilegung</h2>
      <p>
        Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen (§ 36 VSBG).
      </p>
      <h2>Bildnachweis</h2>
      <p>Alle Produktfotos: © {SITE.brand}. Illustrationen: eigene Darstellung.</p>
    </Shell>
  );
}

function Datenschutz() {
  return (
    <Shell title="Datenschutzerklärung">
      <h2>1. Verantwortliche</h2>
      <p>
        {SITE.legalName}, {SITE.street}, {SITE.zipCity}, E-Mail: {SITE.email}. Eine Datenschutzbeauftragte ist
        gesetzlich nicht vorgeschrieben (§ 38 BDSG).
      </p>

      <h2>2. Grundsatz: so wenig Daten wie möglich</h2>
      <p>
        Diese Website setzt <strong>keine Cookies</strong>, nutzt <strong>kein Tracking</strong>, keine Analyse-Tools und
        keine eingebetteten Inhalte Dritter. Schriftarten werden von unserem eigenen Server geladen, nicht von Google.
        Ein Cookie-Banner ist deshalb nicht erforderlich.
      </p>

      <h2>3. Hosting und Server-Logfiles</h2>
      <p>
        Beim Aufruf der Seite verarbeitet unser Hoster [Name, Anschrift, Serverstandort EU] technisch notwendige Daten
        (IP-Adresse, Datum/Uhrzeit, aufgerufene Seite, Browser-Kennung). Rechtsgrundlage ist Art. 6 Abs. 1 lit. f
        DSGVO (sicherer Betrieb). Die Logs werden nach spätestens 14 Tagen gelöscht. Mit dem Hoster besteht ein
        Auftragsverarbeitungsvertrag nach Art. 28 DSGVO.
      </p>

      <h2>4. Warenkorb („Deine Box“)</h2>
      <p>
        Die Inhalte deiner Box werden ausschließlich im Sitzungsspeicher deines Browsers (sessionStorage) abgelegt und
        beim Schließen des Tabs gelöscht. Das ist für den von dir gewünschten Dienst unbedingt erforderlich
        (§ 25 Abs. 2 Nr. 2 TDDDG); es werden dabei keine Daten an uns übertragen.
      </p>

      <h2>5. Anfrage- und Bestellformular</h2>
      <p>
        Wenn du uns eine Anfrage schickst, verarbeiten wir Name, E-Mail, optional Telefon, deine Angaben zum Wunsch
        (Anlass, Termin, Beschreibung, Box-Inhalt) sowie ggf. hochgeladene Referenzbilder. Zweck ist die Bearbeitung
        deiner Anfrage und die Erstellung eines Angebots. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO
        (vorvertragliche Maßnahmen). Die Angabe von Name, E-Mail und Wunsch ist erforderlich, sonst können wir nicht
        antworten. Deine IP-Adresse wird kurzzeitig im Arbeitsspeicher zur Missbrauchsabwehr (Begrenzung der
        Anfragen) genutzt, aber nicht mit der Anfrage gespeichert (Art. 6 Abs. 1 lit. f DSGVO).
      </p>
      <p>
        Bitte gib in der Nachricht keine Gesundheitsdaten an, die über Allergie-Hinweise zur Torte hinausgehen. Teilst
        du uns Allergien mit, verarbeiten wir diese ausschließlich, um dein Produkt sicher herzustellen
        (Art. 9 Abs. 2 lit. a DSGVO – durch deine freiwillige Angabe).
      </p>

      <h2>5a. Bestellungen aus dem Sortiment</h2>
      <p>
        Für eine Bestellung verarbeiten wir Name, E-Mail, Telefonnummer, Termin, bei Lieferung die Adresse, deinen
        optionalen Hinweis sowie die bestellten Produkte und Beträge. Zweck ist die Abwicklung des Kaufvertrags
        (Art. 6 Abs. 1 lit. b DSGVO). Bezahlte Bestellungen bewahren wir gemäß den handels- und steuerrechtlichen
        Pflichten auf (§ 147 AO, § 257 HGB, Art. 6 Abs. 1 lit. c DSGVO). Nicht abgeschlossene Bestellungen löschen wir
        automatisch nach 30 Tagen.
      </p>
      <h2>5b. Zahlungsabwicklung mit Stripe</h2>
      <p>
        Zur Zahlung leiten wir dich auf die Bezahlseite von Stripe Payments Europe, Ltd., 1 Grand Canal Street Lower,
        Dublin 2, Irland, weiter. Dafür übermitteln wir deine E-Mail-Adresse, Bestellnummer, Produkte und Beträge.
        Deine Zahlungsdaten (z. B. Kartennummer) gibst du ausschließlich bei Stripe ein; wir erhalten sie nicht.
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Stripe ist für die Zahlungsabwicklung eigenständig
        verantwortlich und verarbeitet Daten auch in den USA; Stripe ist nach dem EU-US Data Privacy Framework
        zertifiziert. Mehr unter <a href="https://stripe.com/de/privacy" target="_blank" rel="noopener noreferrer">stripe.com/de/privacy</a>.
      </p>
      <h2>6. Referenzbilder</h2>
      <p>
        Hochgeladene Bilder werden auf Schadsoftware geprüft, neu gespeichert (dabei werden Metadaten wie
        GPS-Standort und Kameradaten entfernt), unter einem zufälligen Dateinamen auf unserem Server in der EU abgelegt
        und sind nicht öffentlich abrufbar. Wir nutzen sie nur zur Gestaltung deines Produkts. Lade bitte keine Fotos
        hoch, auf denen Personen erkennbar sind.
      </p>

      <h2>7. Speicherdauer</h2>
      <p>
        Anfragen und Bilder löschen wir automatisch {SITE.retentionDays} Tage nach Eingang, sofern daraus kein Auftrag
        entsteht. Kommt ein Auftrag zustande, bewahren wir die auftragsbezogenen Unterlagen gemäß den gesetzlichen
        Aufbewahrungspflichten (§ 147 AO, § 257 HGB) auf; Referenzbilder löschen wir nach Auslieferung.
      </p>

      <h2>8. E-Mail-Versand</h2>
      <p>
        Über neue Anfragen werden wir per E-Mail über unseren Anbieter [Name, EU-Standort] benachrichtigt. Die Bilder
        werden dabei nicht per E-Mail verschickt. Die Übertragung erfolgt TLS-verschlüsselt.
      </p>

      <h2>9. Instagram</h2>
      <p>
        Wir verlinken auf unser Instagram-Profil. Erst wenn du den Link anklickst, verlässt du unsere Seite; dann gilt
        die Datenschutzerklärung von Meta Platforms Ireland Ltd.
      </p>

      <h2>10. Deine Rechte</h2>
      <p>
        Du hast das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung (Art. 18),
        Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f
        (Art. 21 DSGVO). Eine freiwillig erteilte Einwilligung kannst du jederzeit mit Wirkung für die Zukunft
        widerrufen. Schreib uns dazu einfach an {SITE.email}. Außerdem kannst du dich bei einer
        Datenschutz-Aufsichtsbehörde beschweren, z. B. [zuständige Landesbehörde, etwa LDI NRW].
      </p>

      <h2>11. Sicherheit</h2>
      <p>
        Die Seite ist durchgehend per TLS verschlüsselt. Wir setzen technische und organisatorische Maßnahmen nach
        Art. 32 DSGVO ein (u. a. Zugriffsbeschränkung, Verschlüsselung, automatische Löschung, Schadsoftware-Prüfung).
        Eine automatisierte Entscheidungsfindung findet nicht statt.
      </p>
      <p className="text-sm text-muted-foreground">Stand: {new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</p>
    </Shell>
  );
}

function Agb() {
  return (
    <Shell title="Bestell- & Lieferbedingungen">
      <h2>1. Bestellung aus dem Sortiment und Vertragsschluss</h2>
      <p>
        Die Darstellung des Sortiments ist kein bindendes Angebot. In der Kasse wählst du Termin, Abholung oder
        Lieferung und gibst deine Kontaktdaten an. Mit dem Button „Zahlungspflichtig bestellen“ gibst du ein
        verbindliches Angebot ab und wirst zur Bezahlseite unseres Zahlungsdienstleisters Stripe weitergeleitet. Der
        Vertrag kommt zustande, sobald die Zahlung erfolgreich abgeschlossen ist; du erhältst eine Bestätigung per E-Mail.
        Können wir eine bezahlte Bestellung ausnahmsweise nicht erfüllen, melden wir uns sofort und erstatten den
        vollen Betrag.
      </p>
      <h2>2. Wunschtorten und individuelle Anfragen</h2>
      <p>
        Motivtorten und andere individuelle Wünsche fragst du über das Anfrageformular an. Diese Anfrage ist
        unverbindlich. Wir antworten mit einem Angebot inkl. Endpreis, ggf. Liefergebühr und Termin. Der Vertrag
        kommt erst zustande, wenn du dieses Angebot ausdrücklich bestätigst.
      </p>
      <h2>3. Preise und Zahlung</h2>
      <p>
        Alle Preise sind Endpreise in Euro{SITE.smallBusiness ? '; gemäß § 19 UStG wird keine Umsatzsteuer berechnet' : ' inkl. gesetzlicher MwSt.'}.
        Bei Lieferung kommt eine Liefergebühr von {formatPrice(SITE.deliveryFeeCents)} hinzu; sie wird vor dem
        Bestellen in der Kasse angezeigt. Bestellungen aus dem Sortiment bezahlst du online über Stripe
        (z. B. Karte, Apple Pay, Google Pay). Bei individuellen Anfragen kann eine Anzahlung von [z. B. 30 %] vereinbart werden.
      </p>
      <h2>4. Abholung und Lieferung</h2>
      <p>
        Abholung zum gewählten Termin bei {SITE.street}, {SITE.zipCity}. Lieferung innerhalb von Neuss (PLZ 414…)
        zum gewählten Termin. Bitte Kühlhinweise auf der Verpackung beachten.
      </p>
      <h2>5. Kein Widerrufsrecht</h2>
      <p>
        Ein Widerrufsrecht besteht nicht bei Waren, die nach Kundenspezifikation angefertigt werden oder schnell
        verderben können (§ 312g Abs. 2 Nr. 1 und Nr. 2 BGB). Das betrifft alle unsere frisch gebackenen Produkte.
      </p>
      <h2>6. Stornierung</h2>
      <p>[Eigene Regelung eintragen, z. B. kostenfreie Stornierung bis 7 Tage vor Termin.]</p>
      <h2>7. Allergene</h2>
      <p>
        Zutaten und Allergene findest du bei jedem Produkt und auf der Seite <a href="#/allergene">Allergene &amp; Zutaten</a>.
        Spuren aller in unserer Küche verarbeiteten Allergene können nicht ausgeschlossen werden.
      </p>
    </Shell>
  );
}

function Allergene({ catalog }: { catalog: Catalog | null }) {
  const codes = Object.keys(ALLERGENS) as (keyof typeof ALLERGENS)[];
  return (
    <Shell title="Allergene & Zutaten">
      <p>
        Übersicht der 14 Hauptallergene nach Anhang II der Lebensmittelinformationsverordnung (LMIV). Das vollständige
        Zutatenverzeichnis findest du bei jedem Produkt unter „Zutaten &amp; Allergene“.
      </p>
      {catalog && (
        <div className="overflow-x-auto rounded-lg border-2 border-burgundy bg-paper" tabIndex={0} role="region" aria-label="Allergen-Tabelle">
          <table className="allergen-table min-w-[900px] border-collapse text-[.85rem] [&_td]:border-b [&_td]:px-2.5 [&_td]:py-2 [&_td]:text-center [&_th]:border-b [&_th]:px-2.5 [&_th]:py-2 [&_thead_th]:h-[150px] [&_thead_th]:align-bottom [&_tbody_th]:text-left [&_tbody_th]:whitespace-nowrap">
            <thead>
              <tr>
                <th scope="col">Produkt</th>
                {codes.map((c) => <th scope="col" key={c}><span>{ALLERGENS[c]}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {catalog.products.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}</th>
                  {codes.map((c) => (
                    <td key={c}>{p.allergens.includes(c) ? <span aria-label="enthalten" className="text-burgundy">●</span> : <span aria-label="nicht enthalten">–</span>}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  );
}

export function LegalPage({ page, catalog }: { page: Exclude<Page, 'home'>; catalog: Catalog | null }) {
  switch (page) {
    case 'impressum': return <Impressum />;
    case 'datenschutz': return <Datenschutz />;
    case 'agb': return <Agb />;
    case 'allergene': return <Allergene catalog={catalog} />;
  }
}
