// What a review tried and no example shows: lib-react.spec.ts. In TypeScript, so that the types are tested with it.
import { StrictMode, Suspense, lazy, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { Choice, ChoiceItem } from './lib/react/choice.js';
import { Dialog, DialogBody, DialogClose, DialogFoot, DialogHead, DialogHeading } from './lib/react/dialog.js';
import { Field, FieldInput, FieldLabel } from './lib/react/field.js';
import { Meter, MeterLevel } from './lib/react/meter.js';
import { NumberField, NumberFieldInput, NumberFieldLess, NumberFieldMore } from './lib/react/number-field.js';
import { Pager, PagerOutput, PagerStep } from './lib/react/pager.js';
import { Switch } from './lib/react/switch.js';
import { Tabs, TabsTab } from './lib/react/tabs.js';

const heard: string[] = [], roots = () => (globalThis as unknown as Record<symbol, Set<unknown>>)[Symbol.for('toolkit.lib.roots')]!.size;

/** The app answers with another value than that of the person. */
function Answers() {
  const [view, setView] = useState('day'), [at, setAt] = useState(2), [on, setOn] = useState(false), [two, setTwo] = useState(['a']);
  return (
    <>
      <Choice id="two" data-many aria-label="Two at most" onPartchange={e => { const { value, on } = e.detail; setTwo(all => on ? all.length < 2 ? [...all, value] : all : all.filter(v => v !== value)); }}>{['a', 'b', 'c'].map(v => <ChoiceItem key={v} value={v} aria-pressed={two.includes(v)}>{v}</ChoiceItem>)}</Choice>
      <Tabs id="other" aria-label="Another one" onPartchange={e => setView(e.detail.value === 'week' ? 'year' : e.detail.value)}>{['day', 'week', 'year'].map(v => <TabsTab key={v} value={v} aria-selected={view === v}>{v}</TabsTab>)}</Tabs>
      <Pager id="held" aria-label="Held" data-at={at} data-count={5} data-text="{at} of {count}" onPartchange={e => setAt(Math.min(2, e.detail.at))}><PagerStep data-step="-1" aria-label="Before" /><PagerOutput>{at} of 5</PagerOutput><PagerStep data-step="1" aria-label="After" /></Pager>
      <Switch id="twice" aria-checked={on} onPartchange={() => { setOn(true); setOn(false); }}>Never</Switch>
      <Switch id="alone" aria-checked={false}>No listener</Switch>
      <Field><FieldLabel htmlFor="free">Boxes</FieldLabel><NumberField><NumberFieldInput id="free" type="number" defaultValue={3} onChange={e => heard.push(e.target.value)} /><NumberFieldLess aria-label="Less" /><NumberFieldMore aria-label="More" /></NumberField></Field>
    </>
  );
}
createRoot(document.querySelector('#root')!).render(<StrictMode><Answers /></StrictMode>);

/** A box that comes into the page after React has drawn in it, as that of a note on a map. */
function InBox() {
  const [on, setOn] = useState(false);
  return <><Switch id="boxed" aria-checked={on} onPartchange={e => setOn(e.detail.on)}>In a box</Switch><Meter id="level" aria-label="Level" level={0.4}><MeterLevel /></Meter><Dialog id="there" shown><DialogHead><DialogHeading>There</DialogHeading></DialogHead><DialogBody>Words</DialogBody><DialogFoot><DialogClose data-part="button">Close</DialogClose></DialogFoot></Dialog></>;
}
const box = document.createElement('div');
createRoot(document.createElement('div')).render(createPortal(<InBox />, box));

/** A page of a server, of which a part is taken over late. */
let come = () => {};
const Part = () => { const [view, setView] = useState('a'); return <Tabs id="late-tabs" aria-label="Late" onPartchange={e => setView(e.detail.value)}><TabsTab value="a" aria-selected={view === 'a'}>a</TabsTab><TabsTab value="b" aria-selected={view === 'b'}>b</TabsTab></Tabs>; };
const Late = lazy(() => new Promise<{ default: typeof Part }>(done => { come = () => done({ default: Part }); }));
const Page = ({ part: One }: { part: typeof Part | typeof Late }) => <><Switch aria-checked={false}>First</Switch><Suspense fallback="Wait"><One /></Suspense></>;
const served = document.body.appendChild(document.createElement('div'));
served.innerHTML = renderToString(<Page part={Part} />);
hydrateRoot(served, <Page part={Late} />, { onRecoverableError: () => {} });

const widget = document.body.appendChild(document.createElement('div')), inside = createRoot(widget.attachShadow({ mode: 'open' }));
inside.render(<StrictMode><Switch aria-checked={false}>Widget</Switch></StrictMode>);
Object.assign(window, { heard, roots, ready: true, attach: () => document.body.append(box), come: () => come(), unmount: () => inside.unmount() });
