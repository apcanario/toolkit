// Made by ui/react.mjs from parts/button-group.html. Do not edit.
import { ButtonGroup } from './lib/react/button-group.js';
import { Button } from './lib/react/button.js';

export function Example() {
  return (
    <ButtonGroup id="answer" aria-label="Your answer">
      <Button data-kind="main" value="yes">Approve</Button>
      <Button value="back">Send back</Button>
      <Button value="no">Decline</Button>
    </ButtonGroup>
  );
}
