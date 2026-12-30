// Made by ui/react.mjs from parts/act-on-many.html. Do not edit.
import { ActOnMany, ActOnManyClear, ActOnManyEvery, ActOnManyMore, ActOnManySaid, ActOnManyTool } from './lib/react/act-on-many.js';
import { Toolbar } from './lib/react/toolbar.js';
import { Menu, MenuItem } from './lib/react/menu.js';

export function Example() {
  return (
    <ActOnMany data-el="act-on-many" data-count="3" data-none="Tick rows to act on them" data-one="1 ticked" data-text={"{count} ticked"}>
      <ActOnManySaid role="status">3 ticked</ActOnManySaid>
      <ActOnManyClear aria-label="Take all ticks away" />
      <ActOnManyEvery hidden>All 214</ActOnManyEvery>
      <Toolbar aria-label="For the ticked invoices">
        <ActOnManyTool value="remind">Remind</ActOnManyTool>
        <ActOnManyTool value="paid">Mark as paid</ActOnManyTool>
        <ActOnManyTool value="void">Make void</ActOnManyTool>
        <ActOnManyMore popoverTarget="many-rest" data-away>More</ActOnManyMore>
        <Menu data-el="menu" id="many-rest">
          <MenuItem value="remind">Remind</MenuItem>
          <MenuItem value="paid">Mark as paid</MenuItem>
          <MenuItem value="void">Make void</MenuItem>
        </Menu>
      </Toolbar>
    </ActOnMany>
  );
}
