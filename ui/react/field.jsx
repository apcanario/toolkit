// Made by ui/react.mjs from parts/field.html. Do not edit.
import { Field, FieldError, FieldHint, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  return (
    <Field>
      <FieldLabel htmlFor="day">Day</FieldLabel>
      <FieldInput id="day" inputMode="numeric" pattern="[1-9]|[12][0-9]|3[01]" required defaultValue="24" />
      <FieldHint>1 to 31</FieldHint>
      <FieldError hidden>Write 1 to 31.</FieldError>
    </Field>
  );
}
