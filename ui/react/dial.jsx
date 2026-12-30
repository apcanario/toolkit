// Made by ui/react.mjs from instruments/dial.html. Do not edit.
import { Dial, DialInput, DialLabel, DialSurface, DialValue } from './lib/react/dial.js';

export function Example() {
  return (
    <Dial data-text={"{value} %"}>
      <DialLabel>Tone</DialLabel>
      <DialValue>40 %</DialValue>
      <DialSurface>
        <DialInput type="range" min="0" max="100" defaultValue="40" />
      </DialSurface>
    </Dial>
  );
}
