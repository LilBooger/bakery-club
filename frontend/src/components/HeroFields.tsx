/*
 * Formularfelder auf Basis von HeroUI v3 (React Aria) statt nativer Browser-Steuerelemente.
 * Jedes Feld setzt `name`, damit der Wert wie bisher per FormData übertragen wird
 * (HeroUI/React Aria rendert dafür ein verstecktes Eingabefeld).
 * validationBehavior="aria": Fehler kommen aus unserer eigenen Validierung (isInvalid + FieldError),
 * nicht aus den Browser-Tooltips.
 */
import { useMemo, type ReactNode } from 'react';
import { parseDate } from '@internationalized/date';
import {
  Calendar,
  Checkbox,
  DateField,
  DatePicker,
  FieldError,
  Label,
  ListBox,
  NumberField,
  Radio,
  RadioGroup,
  Select,
} from '@heroui/react';

export function OccasionSelect({ options, defaultValue }: { options: { v: string; l: string }[]; defaultValue: string }) {
  return (
    <Select name="occasion" defaultValue={defaultValue} isRequired validationBehavior="aria" fullWidth>
      <Label>Anlass</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((o) => (
            <ListBox.Item key={o.v} id={o.v} textValue={o.l}>
              {o.l}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

export function ServingsField() {
  return (
    <NumberField name="servings" minValue={1} maxValue={500} validationBehavior="aria" fullWidth>
      <Label>Personen / Stückzahl</Label>
      <NumberField.Group>
        <NumberField.DecrementButton aria-label="Eins weniger" />
        <NumberField.Input placeholder="z. B. 12" />
        <NumberField.IncrementButton aria-label="Eins mehr" />
      </NumberField.Group>
    </NumberField>
  );
}

/**
 * Budget nur als ganze Euro-Zahl. NumberField lässt beim Tippen ausschließlich Ziffern zu
 * (keine Buchstaben, keine Sonderzeichen) und übermittelt den reinen Zahlenwert.
 */
export function BudgetField({ error }: { error?: string }) {
  return (
    <NumberField
      name="budget"
      minValue={0}
      maxValue={99_999}
      step={10}
      formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0, minimumFractionDigits: 0 }}
      isInvalid={!!error}
      validationBehavior="aria"
      fullWidth
      data-field="budget"
    >
      <Label>Budget (optional)</Label>
      <NumberField.Group>
        <NumberField.DecrementButton aria-label="10 € weniger" />
        <NumberField.Input placeholder="z. B. 80 €" />
        <NumberField.IncrementButton aria-label="10 € mehr" />
      </NumberField.Group>
      <FieldError>{error}</FieldError>
    </NumberField>
  );
}

export function DesiredDateField({ min, error }: { min: string; error?: string }) {
  const minValue = useMemo(() => parseDate(min), [min]);
  return (
    <DatePicker
      name="desiredDate"
      minValue={minValue}
      isRequired
      isInvalid={!!error}
      validationBehavior="aria"
      data-field="desiredDate"
    >
      <Label>Wunschtermin</Label>
      <DateField.Group fullWidth>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger aria-label="Kalender öffnen">
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>
      <FieldError>{error}</FieldError>
      <DatePicker.Popover>
        {/* minValue auch hier setzen: HeroUIs Calendar bringt sonst einen eigenen Standard (1900) mit,
            der den Wert vom DatePicker überschreibt – frühere Tage wären dann klickbar. */}
        <Calendar aria-label="Wunschtermin wählen" minValue={minValue}>
          <Calendar.Header>
            <Calendar.YearPickerTrigger>
              <Calendar.YearPickerTriggerHeading />
              <Calendar.YearPickerTriggerIndicator />
            </Calendar.YearPickerTrigger>
            <Calendar.NavButton slot="previous" aria-label="Vorheriger Monat" />
            <Calendar.NavButton slot="next" aria-label="Nächster Monat" />
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
            <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
          </Calendar.Grid>
          <Calendar.YearPickerGrid>
            <Calendar.YearPickerGridBody>{({ year }) => <Calendar.YearPickerCell year={year} />}</Calendar.YearPickerGridBody>
          </Calendar.YearPickerGrid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}

export function FulfilmentRadio({
  value,
  onChange,
  deliveryHint,
}: {
  value?: 'ABHOLUNG' | 'LIEFERUNG';
  onChange?: (v: 'ABHOLUNG' | 'LIEFERUNG') => void;
  deliveryHint?: string;
} = {}) {
  return (
    <RadioGroup
      name="fulfilment"
      {...(value ? { value } : { defaultValue: 'ABHOLUNG' })}
      onChange={(v) => onChange?.(v as 'ABHOLUNG' | 'LIEFERUNG')}
      orientation="horizontal"
      validationBehavior="aria"
    >
      <Label>Abholung oder Lieferung</Label>
      <div className="flex min-h-12 flex-wrap items-center gap-x-6 gap-y-2">
        {[
          ['ABHOLUNG', 'Abholung'],
          ['LIEFERUNG', deliveryHint ? `Lieferung (${deliveryHint})` : 'Lieferung'],
        ].map(([v, l]) => (
          <Radio key={v} value={v}>
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              {l}
            </Radio.Content>
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}

export function ConsentCheckbox({ error, children, name = 'privacyConsent' }: { error?: string; children: ReactNode; name?: string }) {
  return (
    <Checkbox name={name} value="on" isRequired isInvalid={!!error} validationBehavior="aria" data-field={name}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <span className="text-[.92rem] leading-snug">{children}</span>
      </Checkbox.Content>
    </Checkbox>
  );
}
