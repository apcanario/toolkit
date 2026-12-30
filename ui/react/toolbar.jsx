// Made by ui/react.mjs from parts/toolbar.html. Do not edit.
import { useState } from 'react';
import { Toolbar, ToolbarLine, ToolbarMore, ToolbarTool } from './lib/react/toolbar.js';
import { Menu, MenuItem, MenuLine } from './lib/react/menu.js';

export function Example() {
  const [on, setOn] = useState(true);
  return (
    <Toolbar aria-label="Tools for the plan">
      <ToolbarTool data-part="button" value="new">New</ToolbarTool>
      <ToolbarTool data-part="button" value="grid" aria-pressed={on} onPartchange={e => { if (e.detail.on !== undefined) setOn(e.detail.on); }}>Grid</ToolbarTool>
      <ToolbarLine />
      <ToolbarTool data-part="button" value="undo">Undo</ToolbarTool>
      <ToolbarTool data-part="button" value="redo" aria-disabled="true">Redo</ToolbarTool>
      <ToolbarLine />
      <ToolbarTool data-part="button" value="print">Print</ToolbarTool>
      <ToolbarMore data-part="button" popoverTarget="rest" data-away>More</ToolbarMore>
      <Menu data-el="menu" id="rest">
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
