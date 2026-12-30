// Made by ui/react.mjs from parts/switch.html. Do not edit.
import { Switch } from './lib/react/switch.js';

export function Example() {
  return (
    <>
      <Switch aria-checked="true">Haptics</Switch>
      <Switch aria-checked="false">Motion</Switch>
      <Switch aria-checked="false" disabled>Timer</Switch>
    </>
  );
}
