// Made by ui/react.mjs from instruments/meter.html. Do not edit.
import { Meter, MeterLevel, MeterPeak } from './lib/react/meter.js';

export function Example() {
  return (
    <Meter aria-label="Level" level={0.4}>
      <MeterLevel />
      <MeterPeak />
    </Meter>
  );
}
