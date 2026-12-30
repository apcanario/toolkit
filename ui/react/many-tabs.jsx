// Made by ui/react.mjs from parts/many-tabs.html. Do not edit.
import { useState } from 'react';
import { ManyTabs, ManyTabsMore, ManyTabsPanel } from './lib/react/many-tabs.js';
import { Tabs, TabsTab } from './lib/react/tabs.js';
import { Menu, MenuItem } from './lib/react/menu.js';

export function Example() {
  const [value, setValue] = useState('facts');
  return (
    <>
      <ManyTabs onPartchange={e => { if (e.detail.value !== undefined) setValue(e.detail.value); }}>
        <Tabs aria-label="Mill Bakery">
          <TabsTab value="facts" aria-controls="of-facts" aria-selected={value === 'facts'}>Facts</TabsTab>
          <TabsTab value="people" aria-controls="of-people" aria-selected={value === 'people'}>People</TabsTab>
          <TabsTab value="invoices" aria-controls="of-invoices" aria-selected={value === 'invoices'}>Invoices</TabsTab>
          <TabsTab value="orders" aria-controls="of-orders" aria-selected={value === 'orders'}>Orders</TabsTab>
          <TabsTab value="prices" aria-controls="of-prices" aria-selected={value === 'prices'}>Prices</TabsTab>
          <TabsTab value="letters" aria-controls="of-letters" aria-selected={value === 'letters'}>Letters</TabsTab>
        </Tabs>
        <ManyTabsMore popoverTarget="more-tabs" data-away>More</ManyTabsMore>
        <Menu data-el="menu" id="more-tabs">
          <MenuItem value="facts">Facts</MenuItem>
          <MenuItem value="people">People</MenuItem>
          <MenuItem value="invoices">Invoices</MenuItem>
          <MenuItem value="orders">Orders</MenuItem>
          <MenuItem value="prices">Prices</MenuItem>
          <MenuItem value="letters">Letters</MenuItem>
        </Menu>
      </ManyTabs>
      <ManyTabsPanel id="of-facts">A customer since 2019.</ManyTabsPanel>
      <ManyTabsPanel id="of-people" hidden>Two people to write to.</ManyTabsPanel>
      <ManyTabsPanel id="of-invoices" hidden>41 invoices, 2 not paid.</ManyTabsPanel>
      <ManyTabsPanel id="of-orders" hidden>One order each Monday.</ManyTabsPanel>
      <ManyTabsPanel id="of-prices" hidden>Prices of the year 2026.</ManyTabsPanel>
      <ManyTabsPanel id="of-letters" hidden>The last letter is of May.</ManyTabsPanel>
    </>
  );
}
