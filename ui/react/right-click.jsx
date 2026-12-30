// Made by ui/react.mjs from parts/right-click.html. Do not edit.
import { RightClick, RightClickOpener, RightClickThing } from './lib/react/right-click.js';
import { Menu, MenuItem, MenuLine } from './lib/react/menu.js';

export function Example() {
  return (
    <RightClick>
      <ul data-el="things" aria-label="Files">
        <RightClickThing>
          <span data-el="name">Letter to the bank</span>
          <RightClickOpener value="letter" popoverTarget="file-actions" aria-label="Actions for Letter to the bank" />
        </RightClickThing>
        <RightClickThing>
          <span data-el="name">Plan of the garden</span>
          <RightClickOpener value="plan" popoverTarget="file-actions" aria-label="Actions for Plan of the garden" />
        </RightClickThing>
        <RightClickThing>
          <span data-el="name">Rent for March</span>
          <RightClickOpener value="rent" popoverTarget="file-actions" aria-label="Actions for Rent for March" />
        </RightClickThing>
      </ul>
      <Menu data-el="menu" id="file-actions">
        <MenuItem value="open">Open</MenuItem>
        <MenuItem value="copy">Make a copy</MenuItem>
        <MenuLine />
        <MenuItem value="bin">Put in the bin</MenuItem>
      </Menu>
    </RightClick>
  );
}
