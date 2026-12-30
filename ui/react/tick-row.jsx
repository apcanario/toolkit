// Made by ui/react.mjs from parts/tick-row.html. Do not edit.
import { useState } from 'react';
import { TickRow, TickRowBox, TickRowLabel } from './lib/react/tick-row.js';

export function Example() {
  const [on, setOn] = useState(false);
  return (
    <>
      <TickRow aria-pressed={on} onPartchange={e => setOn(e.detail.on)}>
        <TickRowBox aria-hidden="true" />
        <TickRowLabel>Water the plants</TickRowLabel>
      </TickRow>
      <TickRow aria-pressed="true">
        <TickRowBox aria-hidden="true" />
        <TickRowLabel>Send the letter</TickRowLabel>
      </TickRow>
      <TickRow aria-pressed="false" disabled>
        <TickRowBox aria-hidden="true" />
        <TickRowLabel>Buy bread</TickRowLabel>
      </TickRow>
    </>
  );
}
