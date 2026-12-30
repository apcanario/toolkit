// Made by ui/react.mjs from parts/button.html. Do not edit.
import { useState } from 'react';
import { Button } from './lib/react/button.js';

export function Example() {
  const [on, setOn] = useState(true);
  return (
    <>
      <Button type="button" data-el="button" data-kind="main">Start</Button>
      <Button type="button" data-el="button" aria-pressed={on} onPartchange={e => setOn(e.detail.on)}>Repeat</Button>
      <Button type="button" data-el="button" disabled>Later</Button>
      <Button type="button" data-el="button" data-sign="play" aria-pressed="false" aria-label="Play" />
    </>
  );
}
