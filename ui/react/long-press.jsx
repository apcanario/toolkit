// Made by ui/react.mjs from parts/long-press.html. Do not edit.
import { LongPress } from './lib/react/long-press.js';

export function Example() {
  return (
    <>
      <LongPress>Letter to the bank</LongPress>
      <button type="button" data-part="tick-row" data-hold="700" data-el="held" aria-pressed="false">Order paper</button>
    </>
  );
}
