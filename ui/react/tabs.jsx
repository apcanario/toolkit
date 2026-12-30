// Made by ui/react.mjs from parts/tabs.html. Do not edit.
import { useState } from 'react';
import { Tabs, TabsPanel, TabsTab } from './lib/react/tabs.js';

export function Example() {
  const [value, setValue] = useState('day');
  return (
    <>
      <Tabs aria-label="Views" onPartchange={e => setValue(e.detail.value)}>
        <TabsTab value="day" aria-controls="view-day" aria-selected={value === 'day'}>Day</TabsTab>
        <TabsTab value="week" aria-controls="view-week" aria-selected={value === 'week'}>Week</TabsTab>
        <TabsTab value="year" aria-controls="view-year" aria-selected={value === 'year'}>Year</TabsTab>
      </Tabs>
      <TabsPanel id="view-day">
        <h3 data-el="title">Thu 24 Dec</h3>
        <p data-el="text">Stretch, write, run.</p>
      </TabsPanel>
      <TabsPanel id="view-week" hidden>
        <h3 data-el="title">Week 52</h3>
        <p data-el="text">Three days are free.</p>
      </TabsPanel>
      <TabsPanel id="view-year" hidden>
        <h3 data-el="title">2027</h3>
        <p data-el="text">Two trips and one race.</p>
      </TabsPanel>
    </>
  );
}
