// Made by ui/react.mjs from parts/field.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  const [value, setValue] = useState('24');
  return (
    <Field>
      <FieldLabel htmlFor="day">Day</FieldLabel>
      <FieldInput
        id="day"
        type="text"
        inputMode="numeric"
        pattern="[1-9]|[12][0-9]|3[01]"
        required
        autoComplete="off"
        value={value} onInput={e => setValue(e.currentTarget.value)}
      />
      <FieldHint>1 to 31</FieldHint>
      <FieldError hidden>Write 1 to 31.</FieldError>
    </Field>
  );
}
