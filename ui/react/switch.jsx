// Made by ui/react.mjs from parts/switch.html. Do not edit.
import { useState } from 'react';
import { Switch } from './lib/react/switch.js';

export function Example() {
  const [on, setOn] = useState(true);
  return (
    <>
      <Switch aria-checked={on} onPartchange={e => setOn(e.detail.on)}>Haptics</Switch>
      <Switch aria-checked="false">Motion</Switch>
      <Switch aria-checked="false" disabled>Timer</Switch>
    </>
  );
}
