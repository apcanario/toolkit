// Made by ui/react.mjs from parts/button-group.html. Do not edit.
import { ButtonGroup } from './lib/react/button-group.js';
import { Button } from './lib/react/button.js';

export function Example() {
  return (
    <ButtonGroup id="answer" aria-label="Your answer">
      <Button type="button" data-kind="main" data-el="button" value="yes">Approve</Button>
      <Button type="button" data-el="button" value="back">Send back</Button>
      <Button type="button" data-el="button" value="no">Decline</Button>
    </ButtonGroup>
  );
}
