// Made by ui/react.mjs from instruments/dial.html. Do not edit.
import { useState } from 'react';
import { Dial, DialInput, DialLabel, DialSurface, DialValue } from './lib/react/dial.js';

export function Example() {
  const [value, setValue] = useState(40);
  return (
    <Dial data-text={"{value} %"} onPartchange={e => setValue(e.detail.value)}>
      <DialLabel>Tone</DialLabel>
      <DialValue>40 %</DialValue>
      <DialSurface>
        <DialInput type="range" min="0" max="100" value={value} />
      </DialSurface>
    </Dial>
  );
}
