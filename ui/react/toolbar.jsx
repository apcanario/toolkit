// Made by ui/react.mjs from parts/toolbar.html. Do not edit.
import { Toolbar, ToolbarLine, ToolbarMore, ToolbarTool } from './lib/react/toolbar.js';
import { Menu, MenuItem, MenuLine } from './lib/react/menu.js';

export function Example() {
  return (
    <Toolbar aria-label="Tools for the plan">
      <ToolbarTool value="new">New</ToolbarTool>
      <ToolbarTool value="grid" aria-pressed="true">Grid</ToolbarTool>
      <ToolbarLine />
      <ToolbarTool value="undo">Undo</ToolbarTool>
      <ToolbarTool value="redo" aria-disabled="true">Redo</ToolbarTool>
      <ToolbarLine />
      <ToolbarTool value="print">Print</ToolbarTool>
      <ToolbarMore popoverTarget="rest" data-away>More</ToolbarMore>
      <Menu id="rest">
        <MenuItem value="new">New</MenuItem>
        <MenuItem value="grid" aria-checked="true">Grid</MenuItem>
        <MenuLine />
        <MenuItem value="undo">Undo</MenuItem>
        <MenuItem value="redo" aria-disabled="true">Redo</MenuItem>
        <MenuLine />
        <MenuItem value="print">Print</MenuItem>
      </Menu>
    </Toolbar>
  );
}
