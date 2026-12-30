// Made by ui/react.mjs from parts/menu.html. Do not edit.
import { Menu, MenuItem, MenuLine, MenuOpener } from './lib/react/menu.js';

export function Example() {
  return (
    <>
      <MenuOpener data-part="button" popoverTarget="actions">Actions</MenuOpener>
      <Menu data-el="menu" id="actions">
        <MenuItem value="rename">Rename</MenuItem>
        <MenuItem value="move" aria-disabled="true">Move</MenuItem>
        <MenuItem popoverTarget="send-to">Send to</MenuItem>
        <Menu data-el="menu" id="send-to">
          <MenuItem value="print">Printer</MenuItem>
          <MenuItem value="mail">Email</MenuItem>
        </Menu>
        <MenuLine />
        <MenuItem value="grid" aria-checked="true">Show the grid</MenuItem>
      </Menu>
    </>
  );
}
