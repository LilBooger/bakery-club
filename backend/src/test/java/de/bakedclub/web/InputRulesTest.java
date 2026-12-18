package de.bakedclub.web;

import de.bakedclub.web.validation.InputRules;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class InputRulesTest {

    @ParameterizedTest
    @ValueSource(strings = {"Mia", "Jörg Müller-Lüdenscheidt", "Anne-Marie O'Neil", "Zoë", "Dr. Ana Núñez"})
    void acceptsRealNames(String name) {
        assertThat(name).matches(InputRules.NAME);
    }

    @ParameterizedTest
    @ValueSource(strings = {"<script>alert(1)</script>", "Robert'); DROP TABLE inquiry;--", "a", " Mia", "Mia\nBcc: x@y.de",
            "{{7*7}}", "${jndi:ldap://x/a}", "Mia@home", "12345"})
    void rejectsInjectionInNames(String name) {
        assertThat(name).doesNotMatch(InputRules.NAME);
    }

    @ParameterizedTest
    @ValueSource(strings = {"a@b.de", "mia.mueller+torte@example.com", "x_y@sub.domain.org"})
    void acceptsEmails(String email) {
        assertThat(email).matches(InputRules.EMAIL);
    }

    @ParameterizedTest
    @ValueSource(strings = {"a@b", "\"evil\"@x.de", "a@b.de\r\nBcc: x@y.de", "a@b.de\nX", "<a@b.de>", "a b@c.de", "a@-b.de"})
    void rejectsEmailHeaderInjection(String email) {
        assertThat(email).doesNotMatch(InputRules.EMAIL);
    }

    @Test
    void phoneAndBudgetAreStrict() {
        assertThat("+49 2131 / 123-45").matches(InputRules.PHONE_OPTIONAL);
        assertThat("").matches(InputRules.PHONE_OPTIONAL);
        assertThat("0800 CALL ME").doesNotMatch(InputRules.PHONE_OPTIONAL);
        assertThat("80").matches(InputRules.BUDGET);
        assertThat("").matches(InputRules.BUDGET);
        assertThat("80€").doesNotMatch(InputRules.BUDGET);
        assertThat("-5").doesNotMatch(InputRules.BUDGET);
        assertThat("1e5").doesNotMatch(InputRules.BUDGET);
        assertThat("123456").doesNotMatch(InputRules.BUDGET);
    }

    @Test
    void detectsInvisibleControlCharacters() {
        // CVE-2021-42574 „Trojan Source“: Right-to-Left-Override
        assertThat(InputRules.hasForbiddenChars("Torte \u202Eetrot", true)).isTrue();
        assertThat(InputRules.hasForbiddenChars("Torte\u0000", true)).isTrue();
        assertThat(InputRules.hasForbiddenChars("zero\u200Bwidth", true)).isTrue();
        assertThat(InputRules.hasForbiddenChars("Zeile 1\nZeile 2\r\n", true)).isFalse();
        assertThat(InputRules.hasForbiddenChars("Zeile 1\nZeile 2", false)).isTrue();
        // Emojis mit Zero-Width-Joiner bleiben erlaubt
        assertThat(InputRules.hasForbiddenChars("Familie 👨‍👩‍👧 und <3", true)).isFalse();
    }

    @Test
    void normalizesToNfcAndUnixNewlines() {
        String decomposed = "Mu\u0308ller";
        assertThat(InputRules.normalize(decomposed)).isEqualTo("Müller");
        assertThat(InputRules.normalize("  a\r\nb\rc  ")).isEqualTo("a\nb\nc");
        assertThat(InputRules.length("🎂🎂")).isEqualTo(2);
    }
}
