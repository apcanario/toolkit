// Made by ui/react.mjs from parts/tick-row.html. Do not edit.
import { TickRow, TickRowBox, TickRowLabel } from './lib/react/tick-row.js';

export function Example() {
  return (
    <>
      <TickRow aria-pressed="false">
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
