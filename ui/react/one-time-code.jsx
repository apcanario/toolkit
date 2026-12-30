// Made by ui/react.mjs from parts/one-time-code.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { OneTimeCode, OneTimeCodeCell, OneTimeCodeCells, OneTimeCodeInput } from './lib/react/one-time-code.js';

export function Example() {
  const [value, setValue] = useState('');
  return (
    <Field>
      <FieldLabel htmlFor="code">Code from the message</FieldLabel>
      <OneTimeCode>
        <OneTimeCodeInput
          id="code"
          name="code"
          inputMode="numeric"
          maxLength={6}
          pattern={"[0-9]{6}"}
          required
          value={value} onInput={e => setValue(e.currentTarget.value)}
        />
        <OneTimeCodeCells aria-hidden="true">
          <OneTimeCodeCell />
          <OneTimeCodeCell />
          <OneTimeCodeCell />
          <OneTimeCodeCell />
          <OneTimeCodeCell />
          <OneTimeCodeCell />
        </OneTimeCodeCells>
      </OneTimeCode>
      <FieldHint>6 digits, sent to your phone</FieldHint>
      <FieldError hidden>Write all 6 digits</FieldError>
    </Field>
  );
}
