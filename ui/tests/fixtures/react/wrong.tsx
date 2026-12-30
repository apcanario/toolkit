// Each line that is marked is a fault, and TypeScript has to say so: ui/react.test.mjs.
import type { PartElement } from './lib/core.js';
import { Card } from './lib/react/card.js';
import { Dialog } from './lib/react/dialog.js';
import { Meter } from './lib/react/meter.js';
import { Tabs, TabsTab } from './lib/react/tabs.js';
import { createRef } from 'react';
export const right = <Card as="a" href="/x" data-kind="main" data-quiet={false}>Words</Card>;
export const all = [
  <Tabs key="1" onPartchange={e => { e.detail.chosen; }} />, // wrong: no such name in the event
  <Tabs key="2" onPartchange={e => { const n: number = e.detail.value; return void n; }} />, // wrong: it is a string
  <TabsTab key="3" href="/x" />, // wrong: a button has no address
  <TabsTab key="4" aria-selected="maybe" />, // wrong: no such state
  <Dialog key="5" shown="yes" />, // wrong: true or false
  <Meter key="6" level="0.4" />, // wrong: a number
  <Dialog key="7" ref={createRef<PartElement<'tabs'>>()} />, // wrong: another element
  <Card key="8" as="nothing" />, // wrong: no such element
];
