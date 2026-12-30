// Made by ui/react.mjs from parts/number-field.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { NumberField, NumberFieldInput, NumberFieldLess, NumberFieldMore } from './lib/react/number-field.js';

export function Example() {
  const [value, setValue] = useState('3');
  return (
    <>
      <Field>
        <FieldLabel htmlFor="boxes">Boxes</FieldLabel>
        <NumberField>
          <NumberFieldInput id="boxes" name="boxes" min="1" max="12" required value={value} onInput={e => setValue(e.currentTarget.value)} />
          <NumberFieldLess tabIndex={-1} aria-label="One box less" />
          <NumberFieldMore tabIndex={-1} aria-label="One box more" />
        </NumberField>
        <FieldHint>1 to 12</FieldHint>
        <FieldError hidden>Write a whole number, 1 to 12</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="load">Weight of one in kilograms</FieldLabel>
        <NumberField>
          <NumberFieldInput id="load" name="load" inputMode="decimal" min="0" step="0.1" data-by="0.5" defaultValue="2.5" />
          <NumberFieldLess tabIndex={-1} aria-label="Half a kilogram less" />
          <NumberFieldMore tabIndex={-1} aria-label="Half a kilogram more" />
        </NumberField>
      </Field>
    </>
  );
}
