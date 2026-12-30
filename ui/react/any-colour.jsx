// Made by ui/react.mjs from parts/any-colour.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { AnyColour, AnyColourArea, AnyColourBox, AnyColourHue, AnyColourInput, AnyColourOpener, AnyColourOption, AnyColourReady } from './lib/react/any-colour.js';

export function Example() {
  const [value, setValue] = useState('#2f6f8f');
  return (
    <Field>
      <FieldLabel htmlFor="paint">Colour of the shop</FieldLabel>
      <AnyColour>
        <AnyColourOpener popoverTarget="paint-box" aria-label="Pick a colour" />
        <AnyColourBox id="paint-box" aria-label="Pick a colour">
          <AnyColourArea
            role="slider"
            tabIndex={0}
            aria-label="How strong and how light"
            aria-valuenow={67}
            data-text={"{strength} percent strong, {light} percent light"}
          />
          <AnyColourHue min="0" max="359" defaultValue="200" aria-label="Hue" />
          <AnyColourReady role="radiogroup" aria-label="Colours of the shop">
            <AnyColourOption value="#2f6f8f">River</AnyColourOption>
            <AnyColourOption value="#c8452d">Brick</AnyColourOption>
            <AnyColourOption value="#e0a526">Crust</AnyColourOption>
            <AnyColourOption value="#4f7a4a">Sage</AnyColourOption>
            <AnyColourOption value="#6b4a7d">Plum</AnyColourOption>
            <AnyColourOption value="#efe8da">Flour</AnyColourOption>
          </AnyColourReady>
        </AnyColourBox>
        <AnyColourInput
          id="paint"
          name="paint"
          dir="ltr"
          autoCapitalize="off"
          spellCheck="false"
          value={value} onInput={e => setValue(e.currentTarget.value)}
        />
      </AnyColour>
      <FieldHint>A code as #2f6f8f, or a name as teal</FieldHint>
      <FieldError hidden>This is no colour. Write a code as #2f6f8f</FieldError>
    </Field>
  );
}
