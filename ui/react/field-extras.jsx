// Made by ui/react.mjs from parts/field-extras.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { FieldExtras, FieldExtrasAfter, FieldExtrasBefore, FieldExtrasInput, FieldExtrasShow } from './lib/react/field-extras.js';

export function Example() {
  const [value, setValue] = useState('240.00');
  return (
    <>
      <Field>
        <FieldLabel htmlFor="cost">Price in euros</FieldLabel>
        <FieldExtras>
          <FieldExtrasBefore aria-hidden="true">€</FieldExtrasBefore>
          <FieldExtrasInput
            id="cost"
            type="text"
            inputMode="decimal"
            pattern={"[0-9]+([.,][0-9]{1,2})?"}
            required
            autoComplete="off"
            value={value} onInput={e => setValue(e.currentTarget.value)}
          />
        </FieldExtras>
        <FieldHint>With or without cents</FieldHint>
        <FieldError hidden>Write a price, as 12.50</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="mass">Weight in kilograms</FieldLabel>
        <FieldExtras>
          <FieldExtrasInput id="mass" type="text" inputMode="decimal" defaultValue="18" autoComplete="off" />
          <FieldExtrasAfter aria-hidden="true">kg</FieldExtrasAfter>
        </FieldExtras>
      </Field>
      <Field>
        <FieldLabel htmlFor="secret">Password</FieldLabel>
        <FieldExtras>
          <FieldExtrasInput id="secret" type="password" defaultValue="quiet-river" autoComplete="current-password" />
          <FieldExtrasShow aria-pressed="false" aria-label="Show the password" />
        </FieldExtras>
      </Field>
    </>
  );
}
