package de.bakedclub.web.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SafeTextValidator implements ConstraintValidator<SafeText, String> {

    private boolean multiline;
    private int max;

    @Override
    public void initialize(SafeText annotation) {
        this.multiline = annotation.multiline();
        this.max = annotation.max();
    }

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null) {
            return true; // @NotBlank/@NotNull entscheiden über Pflichtfelder
        }
        if (InputRules.hasForbiddenChars(value, multiline)) {
            return false;
        }
        return max <= 0 || InputRules.length(InputRules.normalize(value)) <= max;
    }
}
