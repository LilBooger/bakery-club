package de.bakedclub.web.validation;

import java.text.Normalizer;
import java.util.regex.Pattern;

/**
 * Zentrale Eingaberegeln (Whitelists) – identisch mit frontend/src/lib/validation.ts.
 *
 * <p>Schutz vor Injection entsteht hier in Schichten: (1) strikte Whitelists und Längen für
 * strukturierte Felder, (2) Verbot unsichtbarer Steuerzeichen in Freitext, (3) kontextgerechte
 * Ausgabe – JPA nutzt nur gebundene Parameter (SQL), die Benachrichtigung ist reiner Text
 * (keine HTML-Mail), das Frontend escapt per React. Freitext wird bewusst nicht „entschärft“
 * (z. B. Entfernen von {@code <}), weil das legitime Eingaben wie „&lt;3“ zerstört und echte
 * Angriffe nicht zuverlässig verhindert (OWASP: Output Encoding statt Input Sanitizing).
 */
public final class InputRules {

    private InputRules() {}

    public static final int NAME_MAX = 100;
    public static final int EMAIL_MAX = 254;
    public static final int PHONE_MAX = 30;
    public static final int MESSAGE_MIN = 10;
    public static final int MESSAGE_MAX = 2000;

    /** Buchstaben (inkl. Umlaute/Akzente), Leerzeichen, Punkt, Apostroph, Bindestrich. */
    public static final String NAME = "^[\\p{L}\\p{M}][\\p{L}\\p{M} .'\\-]{1,99}$";
    /** Strenger als RFC 5322: keine Anführungszeichen, Kommentare oder Zeilenumbrüche (Header-Injection). */
    public static final String EMAIL = "^[A-Za-z0-9._%+\\-]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9\\-]{0,61}[A-Za-z0-9])?"
            + "(?:\\.[A-Za-z0-9](?:[A-Za-z0-9\\-]{0,61}[A-Za-z0-9])?)*\\.[A-Za-z]{2,24}$";
    /** Leer oder 6–30 Zeichen aus Ziffern, Leerzeichen und + ( ) / -. */
    public static final String PHONE_OPTIONAL = "^$|^\\+?[0-9 ()/\\-]{6,30}$";
    public static final String PHONE_REQUIRED = "^\\+?[0-9 ()/\\-]{6,30}$";
    /** Budget: leer oder ganze Euro, höchstens 5 Ziffern – keine Buchstaben, keine Sonderzeichen. */
    public static final String BUDGET = "^$|^[0-9]{1,5}$";
    public static final String ZIP = "^[0-9]{5}$";
    public static final String STREET = "^[\\p{L}\\p{M}0-9][\\p{L}\\p{M}0-9 .,'/\\-]{2,99}$";
    public static final String CITY = "^[\\p{L}\\p{M}][\\p{L}\\p{M} .'\\-()]{1,59}$";
    /** Feste Auswahl im Formular – alles andere wird abgelehnt. */
    public static final String PRODUCT_WISH =
            "^(Motivtorte|Vintage-Herztorte|Cupcakes|Melt Cookies|Fudge Brownies|Gemischte Box|Etwas anderes)$";

    /**
     * Steuerzeichen (C0/C1 inkl. NUL), Bidi-Overrides/-Isolates (CVE-2021-42574 „Trojan Source“),
     * Zero-Width-Space/-Non-Joiner, LRM/RLM, Zeilen-/Absatztrenner und BOM.
     * U+200D (Zero-Width-Joiner) bleibt erlaubt – Teil zusammengesetzter Emojis.
     */
    private static final Pattern FORBIDDEN_SINGLE = Pattern.compile(
            "[\\x{0000}-\\x{001F}\\x{007F}-\\x{009F}\\x{200B}\\x{200C}\\x{200E}\\x{200F}"
                    + "\\x{202A}-\\x{202E}\\x{2028}\\x{2029}\\x{2066}-\\x{2069}\\x{FEFF}]");
    /** Wie oben, aber Tab (09), Zeilenumbruch (0A) und Wagenrücklauf (0D) erlaubt. */
    private static final Pattern FORBIDDEN_MULTI = Pattern.compile(
            "[\\x{0000}-\\x{0008}\\x{000B}\\x{000C}\\x{000E}-\\x{001F}\\x{007F}-\\x{009F}\\x{200B}\\x{200C}"
                    + "\\x{200E}\\x{200F}\\x{202A}-\\x{202E}\\x{2028}\\x{2029}\\x{2066}-\\x{2069}\\x{FEFF}]");

    public static boolean hasForbiddenChars(String s, boolean multiline) {
        return s != null && (multiline ? FORBIDDEN_MULTI : FORBIDDEN_SINGLE).matcher(s).find();
    }

    /** Einheitliche Speicherform: Unicode NFC, Zeilenenden \n, ohne Leerraum am Rand. Null bleibt null. */
    public static String normalize(String s) {
        if (s == null) {
            return null;
        }
        return Normalizer.normalize(s, Normalizer.Form.NFC).replace("\r\n", "\n").replace('\r', '\n').strip();
    }

    /** Wie {@link #normalize}, aber leere Werte werden zu null. */
    public static String normalizeOrNull(String s) {
        String n = normalize(s);
        return n == null || n.isEmpty() ? null : n;
    }

    /** Länge in Unicode-Codepoints (so zählt auch das Frontend). */
    public static int length(String s) {
        return s == null ? 0 : s.codePointCount(0, s.length());
    }
}
