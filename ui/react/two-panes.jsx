// Made by ui/react.mjs from parts/two-panes.html. Do not edit.
import { useState } from 'react';
import { TwoPanes, TwoPanesBar, TwoPanesFirst, TwoPanesSecond } from './lib/react/two-panes.js';

export function Example() {
  const [value, setValue] = useState(40);
  return (
    <TwoPanes place={value} onPartchange={e => setValue(e.detail.value)}>
      <TwoPanesFirst id="stops" role="region" aria-label="Stops" data-least="84">
        <p data-own="">Mill Bakery</p>
        <p data-own="">Harbour café</p>
      </TwoPanesFirst>
      <TwoPanesBar aria-valuenow={40} data-text={"{value} percent"} data-shut="Closed" />
      <TwoPanesSecond role="region" aria-label="The stop" data-least="100">
        <p data-own="">40 loaves of rye, before seven</p>
      </TwoPanesSecond>
    </TwoPanes>
  );
}
