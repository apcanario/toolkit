// Made by ui/react.mjs from parts/tabs.html. Do not edit.
import { Tabs, TabsPanel, TabsTab } from './lib/react/tabs.js';

export function Example() {
  return (
    <>
      <Tabs aria-label="Views">
        <TabsTab value="day" aria-controls="view-day" aria-selected="true">Day</TabsTab>
        <TabsTab value="week" aria-controls="view-week">Week</TabsTab>
        <TabsTab value="year" aria-controls="view-year">Year</TabsTab>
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
