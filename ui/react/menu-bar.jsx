// Made by ui/react.mjs from parts/menu-bar.html. Do not edit.
import { MenuBar, MenuBarOpener } from './lib/react/menu-bar.js';
import { Menu, MenuItem } from './lib/react/menu.js';

export function Example() {
  return (
    <MenuBar aria-label="Drawing">
      <MenuBarOpener popoverTarget="file">File</MenuBarOpener>
      <Menu data-el="menu" id="file">
        <MenuItem value="open">Open…</MenuItem>
        <MenuItem popoverTarget="save-as">Save as</MenuItem>
        <Menu data-el="menu" id="save-as">
          <MenuItem popoverTarget="picture">Picture</MenuItem>
          <Menu data-el="menu" id="picture">
            <MenuItem value="small">Small</MenuItem>
            <MenuItem value="large">Large</MenuItem>
          </Menu>
          <MenuItem value="paper">Paper</MenuItem>
        </Menu>
      </Menu>
      <MenuBarOpener popoverTarget="edit">Edit</MenuBarOpener>
      <Menu data-el="menu" id="edit">
        <MenuItem value="undo" aria-disabled="true">Undo</MenuItem>
        <MenuItem value="copy">Copy</MenuItem>
      </Menu>
      <MenuBarOpener popoverTarget="view">View</MenuBarOpener>
      <Menu data-el="menu" id="view">
        <MenuItem value="grid" aria-checked="true">Show the grid</MenuItem>
        <MenuItem value="rulers" aria-checked="false">Show the rulers</MenuItem>
      </Menu>
    </MenuBar>
  );
}
