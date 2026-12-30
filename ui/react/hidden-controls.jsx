// Made by ui/react.mjs from parts/hidden-controls.html. Do not edit.
import { HiddenControls } from './lib/react/hidden-controls.js';

export function Example() {
  return (
    <HiddenControls data-armed data-after="5">
      <button type="button">Next</button>
      <div data-keep="">A place that is read or played</div>
    </HiddenControls>
  );
}
