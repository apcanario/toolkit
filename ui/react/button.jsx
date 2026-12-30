// Made by ui/react.mjs from parts/button.html. Do not edit.
import { Button } from './lib/react/button.js';

export function Example() {
  return (
    <>
      <Button data-kind="main">Start</Button>
      <Button aria-pressed="true">Repeat</Button>
      <Button disabled>Later</Button>
      <Button data-sign="play" aria-pressed="false" aria-label="Play" />
    </>
  );
}
