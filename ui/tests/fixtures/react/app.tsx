// An app of its own, as somebody writes it: the hard cases of lib-react.spec.ts. In TypeScript, so that the types are tested with it.
import { StrictMode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { PartElement } from './lib/core.js';
import { Combobox, ComboboxBox, ComboboxInput, ComboboxLabel, ComboboxList, ComboboxNone, ComboboxOption, ComboboxSaid, ComboboxValue } from './lib/react/combobox.js';
import { Dialog, DialogBody, DialogClose, DialogFoot, DialogHead, DialogHeading } from './lib/react/dialog.js';
import { Field, FieldInput, FieldLabel } from './lib/react/field.js';
import { FieldExtras, FieldExtrasShow } from './lib/react/field-extras.js';
import { FindAll, FindAllCount, FindAllGroups, FindAllInput, FindAllList, FindAllSay } from './lib/react/find-all.js';
import { NumberField, NumberFieldInput, NumberFieldLess, NumberFieldMore } from './lib/react/number-field.js';
import { Pager, PagerOutput, PagerStep } from './lib/react/pager.js';
import { Switch } from './lib/react/switch.js';
import { Tabs, TabsPanel, TabsTab } from './lib/react/tabs.js';
import { Tag, TagRemove, TagWords } from './lib/react/tag.js';
import { Waiting, WaitingDone, WaitingSaid, WaitingStart } from './lib/react/waiting.js';

const Late = lazy(() => import('./lib/react/disclosure.js').then(({ Disclosure, DisclosureSummary, DisclosureBody }) => ({
  default: ({ hear }: { hear: (open: boolean) => void }) => <Disclosure id="late" onPartchange={e => hear(e.detail.open)}><DisclosureSummary>More</DisclosureSummary><DisclosureBody>Words</DisclosureBody></Disclosure>,
})));
const TOWNS = { fao: 'Faro', lis: 'Lisbon', opo: 'Porto' };

/** A list that is drawn again: its tags are taken away by the library and by the app. */
function Towns() {
  const [towns, setTowns] = useState(['fao', 'lis', 'opo']);
  return (
    <>
      <div id="towns">{towns.map(town => <Tag key={town} data-value={town} onPartchange={e => setTowns(all => all.filter(t => t !== e.detail.value))}><TagWords>{TOWNS[town as keyof typeof TOWNS]}</TagWords><TagRemove aria-label={`Take ${town} away`} /></Tag>)}</div>
      <button id="turn" onClick={() => setTowns(all => [...all].reverse())}>Turn the list</button>
      <button id="add" onClick={() => setTowns(all => ['lis', ...all])}>Put Lisbon back</button>
    </>
  );
}
function App() {
  const [view, setView] = useState('day'), [on, setOn] = useState(false), [name, setName] = useState(''), [secret, setSecret] = useState('river'), [at, setAt] = useState(2), [town, setTown] = useState('opo'), [boxes, setBoxes] = useState('3');
  const [asks, setAsks] = useState(false), [late, setLate] = useState<string>(), [words, setWords] = useState(''), [is, setIs] = useState<'work' | 'done'>('work'), [here, setHere] = useState(true), [strict, setStrict] = useState(false);
  const tabs = useRef<PartElement<'tabs'>>(null);
  useEffect(() => { Object.assign(window, { ready: true, tabsAre: tabs.current?.dataset.part }); }, []);
  return (
    <>
      <Tabs ref={tabs} aria-label="Views" onPartchange={e => setView(e.detail.value)}>
        {['day', 'week', 'year'].map(v => <TabsTab key={v} value={v} aria-controls={`view-${v}`} aria-selected={view === v}>{v}</TabsTab>)}
      </Tabs>
      {['day', 'week', 'year'].map(v => <TabsPanel key={v} id={`view-${v}`} hidden={view !== v}>{v}</TabsPanel>)}
      <button id="to-year" onClick={() => setView('year')}>To the year</button>

      <Switch id="refused" aria-checked={on} onPartchange={e => { if (strict) e.preventDefault(); else setOn(e.detail.on); }}>Sound</Switch>
      <button id="strict" onClick={() => setStrict(true)}>Refuse from now on</button>

      <Field><FieldLabel htmlFor="name">Name</FieldLabel><FieldInput id="name" type="text" value={name} onChange={e => setName(e.target.value.toUpperCase())} /></Field>
      <Field><FieldLabel htmlFor="secret">Password</FieldLabel><FieldExtras><FieldInput id="secret" type="password" value={secret} onChange={e => setSecret(e.target.value)} /><FieldExtrasShow aria-pressed="false">Show</FieldExtrasShow></FieldExtras></Field>
      <Field><FieldLabel htmlFor="boxes">Boxes</FieldLabel><NumberField><NumberFieldInput id="boxes" type="number" min={1} max={9} value={boxes} onChange={e => setBoxes(e.target.value)} /><NumberFieldLess aria-label="Less" /><NumberFieldMore aria-label="More" /></NumberField></Field>
      <output id="known">{JSON.stringify({ view, on, name, secret, at, town, boxes, asks, words, late })}</output>

      <Pager data-at={at} data-count={5} data-text="{at} of {count}" aria-label="Page" onPartchange={e => setAt(e.detail.at)}>
        <PagerStep data-step="-1" aria-label="Before" /><PagerOutput>{at} of {5}</PagerOutput><PagerStep data-step="1" aria-label="After" />
      </Pager>
      <button id="to-five" onClick={() => setAt(5)}>To the last page</button>

      <Combobox onPartchange={e => { if (e.detail.value !== undefined) setTown(e.detail.value); }}>
        <ComboboxLabel htmlFor="town">Town</ComboboxLabel><ComboboxInput id="town" defaultValue="Porto" /><ComboboxValue name="town" hidden value={town} />
        <ComboboxBox><ComboboxList>{Object.entries(TOWNS).map(([id, words]) => <ComboboxOption key={id} data-value={id}>{words}</ComboboxOption>)}</ComboboxList><ComboboxSaid><ComboboxNone hidden>No town</ComboboxNone></ComboboxSaid></ComboboxBox>
      </Combobox>

      <FindAll id="find" aria-label="Search" seek={words} onPartchange={e => { if (e.detail.words !== undefined) setWords(e.detail.words); }} fill={{ find: text => ({ groups: [{ id: 'all', name: `All ${on}`, total: 1, rows: [{ id: 'a', title: text || 'nothing' }] }] }) }}>
        <FindAllInput id="words" /><FindAllCount role="status" /><FindAllList><FindAllSay /><FindAllGroups /></FindAllList>
      </FindAll>
      <button id="find-iris" onClick={() => setWords('iris')}>Look for iris</button>

      <button id="ask" onClick={() => setAsks(true)}>Ask</button>
      {here && <Dialog id="question" shown={asks} onPartchange={e => setAsks(e.detail.open)}><DialogHead><DialogHeading>Sure?</DialogHeading></DialogHead><DialogBody>One line.</DialogBody><DialogFoot><DialogClose data-part="button">No</DialogClose></DialogFoot></Dialog>}
      <button id="gone" onClick={() => setHere(false)}>Take the dialog away</button>

      <Waiting data-is={is}><WaitingSaid><WaitingStart>Loads</WaitingStart><WaitingDone hidden>It is there</WaitingDone></WaitingSaid></Waiting>
      <button id="done" onClick={() => setIs('done')}>It came</button>

      <Towns />
      <button id="load" onClick={() => setLate('comes')}>Load more</button>
      {late && <Suspense fallback={null}><Late hear={open => setLate(open ? 'open' : 'shut')} /></Suspense>}
      <div id="shadow" />
    </>
  );
}
createRoot(document.querySelector('#root')!).render(<StrictMode><App /></StrictMode>);

/** A second root in a shadow root, as in a widget. */
function Inside() {
  const [on, setOn] = useState(false);
  return <Switch aria-checked={on} onPartchange={e => setOn(e.detail.on)}>{on ? 'It is on' : 'It is off'}</Switch>;
}
const host = document.body.appendChild(document.createElement('div'));
host.id = 'widget';
createRoot(host.attachShadow({ mode: 'open' })).render(<StrictMode><Inside /></StrictMode>);
