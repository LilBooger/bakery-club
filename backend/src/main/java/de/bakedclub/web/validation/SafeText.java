package de.bakedclub.web.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Lehnt unsichtbare Steuer- und Richtungszeichen ab (siehe {@link InputRules#hasForbiddenChars}).
 * {@code multiline = true} erlaubt Zeilenumbrüche und Tabs (Freitext), sonst nicht.
 * {@code max} prüft die Länge in Unicode-Codepoints (0 = keine Prüfung).
 */
@Documented
@Constraint(validatedBy = SafeTextValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT, ElementType.TYPE_USE})
@Retention(RetentionPolicy.RUNTIME)
public @interface SafeText {
    String message() default "Der Text enthält unzulässige Steuerzeichen.";
    boolean multiline() default false;
    int max() default 0;
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
