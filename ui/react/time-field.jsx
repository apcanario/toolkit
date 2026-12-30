// Made by ui/react.mjs from parts/time-field.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { TimeField, TimeFieldBox, TimeFieldInput, TimeFieldList, TimeFieldOpener, TimeFieldOption } from './lib/react/time-field.js';

export function Example() {
  const [value, setValue] = useState('09:30');
  return (
    <Field>
      <FieldLabel htmlFor="pick-up">Pick-up</FieldLabel>
      <TimeField>
        <TimeFieldInput id="pick-up" name="pick-up" min="08:00" max="17:00" required value={value} onInput={e => setValue(e.currentTarget.value)} />
        <TimeFieldOpener aria-label="Show the times" />
        <TimeFieldBox data-from="end">
          <TimeFieldList>
            <TimeFieldOption value="08:00">08:00</TimeFieldOption>
            <TimeFieldOption value="08:30">08:30</TimeFieldOption>
            <TimeFieldOption value="09:00">09:00</TimeFieldOption>
            <TimeFieldOption value="09:30">09:30</TimeFieldOption>
            <TimeFieldOption value="10:00">10:00</TimeFieldOption>
            <TimeFieldOption value="10:30" aria-disabled="true">10:30</TimeFieldOption>
            <TimeFieldOption value="11:00">11:00</TimeFieldOption>
            <TimeFieldOption value="11:30">11:30</TimeFieldOption>
            <TimeFieldOption value="12:00">12:00</TimeFieldOption>
            <TimeFieldOption value="12:30">12:30</TimeFieldOption>
            <TimeFieldOption value="13:00">13:00</TimeFieldOption>
            <TimeFieldOption value="13:30">13:30</TimeFieldOption>
            <TimeFieldOption value="14:00">14:00</TimeFieldOption>
            <TimeFieldOption value="14:30">14:30</TimeFieldOption>
            <TimeFieldOption value="15:00">15:00</TimeFieldOption>
            <TimeFieldOption value="15:30">15:30</TimeFieldOption>
            <TimeFieldOption value="16:00">16:00</TimeFieldOption>
            <TimeFieldOption value="16:30">16:30</TimeFieldOption>
            <TimeFieldOption value="17:00">17:00</TimeFieldOption>
            <TimeFieldOption value="17:30">17:30</TimeFieldOption>
          </TimeFieldList>
        </TimeFieldBox>
      </TimeField>
      <FieldHint>We are open from 8:00 to 17:00</FieldHint>
      <FieldError hidden>Choose a time from 8:00 to 17:00</FieldError>
    </Field>
  );
}
