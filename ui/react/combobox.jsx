// Made by ui/react.mjs from parts/combobox.html. Do not edit.
import { useState } from 'react';
import { Combobox, ComboboxBox, ComboboxError, ComboboxHint, ComboboxInput, ComboboxLabel, ComboboxList, ComboboxNone, ComboboxOpen, ComboboxOption, ComboboxSaid, ComboboxValue, ComboboxWait } from './lib/react/combobox.js';

export function Example() {
  const [value, setValue] = useState('opo');
  return (
    <Combobox onPartchange={e => { if (e.detail.value !== undefined) setValue(e.detail.value); }}>
      <ComboboxLabel htmlFor="town">Town</ComboboxLabel>
      <ComboboxInput id="town" defaultValue="Porto" required />
      <ComboboxOpen aria-label="Show the towns" />
      <ComboboxValue name="town" hidden value={value} />
      <ComboboxHint>Type a few letters.</ComboboxHint>
      <ComboboxError hidden>Choose a town from the list.</ComboboxError>
      <ComboboxBox id="towns">
        <ComboboxList>
          <ComboboxOption data-value="bga">Braga</ComboboxOption>
          <ComboboxOption data-value="evr" aria-disabled="true">Évora</ComboboxOption>
          <ComboboxOption data-value="fao">Faro</ComboboxOption>
          <ComboboxOption data-value="lis">Lisbon</ComboboxOption>
          <ComboboxOption data-value="opo">Porto</ComboboxOption>
        </ComboboxList>
        <ComboboxSaid>
          <ComboboxWait hidden>Looking for towns…</ComboboxWait>
          <ComboboxNone hidden>No town has these letters</ComboboxNone>
        </ComboboxSaid>
      </ComboboxBox>
    </Combobox>
  );
}
