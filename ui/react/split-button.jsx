// Made by ui/react.mjs from parts/split-button.html. Do not edit.
import { SplitButton, SplitButtonMain, SplitButtonMore } from './lib/react/split-button.js';
import { Menu, MenuItem, MenuLine } from './lib/react/menu.js';

export function Example() {
  return (
    <SplitButton>
      <SplitButtonMain data-part="button" data-kind="main">Send</SplitButtonMain>
      <SplitButtonMore data-part="button" data-kind="main" popoverTarget="ways" aria-label="Other ways to send" />
      <Menu data-el="menu" id="ways">
        <MenuItem value="later">Send tomorrow</MenuItem>
        <MenuItem value="copy">Send with a copy to me</MenuItem>
        <MenuLine />
        <MenuItem value="draft">Keep as a draft</MenuItem>
      </Menu>
    </SplitButton>
  );
}
