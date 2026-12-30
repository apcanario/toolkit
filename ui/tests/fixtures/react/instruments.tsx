// The instruments that draw on a canvas, in an app that changes their data and answers with its own values: lib-react.spec.ts.
import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Progress, ProgressBar, ProgressLabel } from './lib/react/progress.js';
import { Upload, UploadArea, UploadRemove, UploadRow, UploadRows } from './lib/react/upload.js';
import { stage } from './engines/stage.js';
import { play } from './lib/instruments/handpan.js';
import { Bloom, BloomLine, BloomStage, BloomSurface } from './lib/react/bloom.js';
import { Handpan, HandpanField, HandpanNote } from './lib/react/handpan.js';
import { Radar, RadarMark, RadarSurface } from './lib/react/radar.js';
import { Scenes } from './lib/react/scenes.js';
import { Sphere, SphereBall, SphereGrip, SphereList, SphereMark, SphereNames, SphereNote, SphereStage, SphereTitle } from './lib/react/sphere.js';
import { Strip, StripEntry, StripNote, StripNotes } from './lib/react/strip.js';
import { Field, FieldInput, FieldLabel } from './lib/react/field.js';
import { TouchPad, TouchPadFinger, TouchPadLane, TouchPadName, TouchPadSurface, TouchPadX, TouchPadY } from './lib/react/touch-pad.js';

const known: Record<string, unknown> = { reads: 0, drawn: '' }, size = { width: 300, height: 200 }, box = (part: Element) => ({ w: part.clientWidth, h: part.clientHeight });
const POINTS = [{ id: 'basil', name: 'Basil', group: 'leaf', named: true }, { id: 'sage', name: 'Sage', group: 'leaf', named: true }];

function App() {
  const [on, setOn] = useState([false, false, false, false]), [dots, setDots] = useState([0]), [pick, setPick] = useState({ stage: 0, line: 0 }), [turn, setTurn] = useState(2.5), [notes, setNotes] = useState([48]), [lines, setLines] = useState(3), [low, setLow] = useState(true);
  const [scene, setScene] = useState<string | null>('red'), [id, setId] = useState<string | number | null>(null), [at, setAt] = useState({ x: 70, y: 20 }), pan = useRef<HTMLElement>(null);
  Object.assign(known, { on, pick, id, at });
  return (
    <>
      <button id="dots" onClick={() => setDots([0.25, 0.5])}>Dots</button>
      <button id="turn" onClick={() => setTurn(3)}>Turn</button>
      <button id="pick" onClick={() => setPick({ stage: 1, line: 1 })}>Pick</button>
      <button id="more" onClick={() => { setLines(8); setPick({ stage: 1, line: 6 }); }}>More lines</button>
      <button id="lanes" onClick={() => setLow(false)}>Other lanes</button>
      <button id="notes" onClick={() => setNotes([57])}>Notes</button>
      <button id="scene" onClick={() => setScene('blue')}>Scene</button>
      <button id="no-scene" onClick={() => setScene(null)}>No scene</button>
      <button id="sage" onClick={() => setId('sage')}>Sage</button>
      <button id="none" onClick={() => setId(null)}>None</button>
      <button id="far" onClick={() => setAt({ x: 10, y: 40 })}>Far</button>
      <button id="play" onClick={() => play(pan.current!, '57')}>Play</button>
      <Radar id="radar" aria-label="Radar" style={size} feed={part => ({ ...box(part), rings: [dots] })} onPartchange={e => { const { index, on } = e.detail; setOn(all => all.map((was, i) => i === index ? on : was)); }}>
        <RadarSurface />{on.map((one, i) => <RadarMark key={i} aria-label={`Mark ${i}`} aria-pressed={one} />)}
      </Radar>
      <Radar id="own" aria-label="Its own state" style={size} feed={part => ({ ...box(part), rings: [[0]] })}><RadarSurface /><RadarMark aria-label="Own mark" /></Radar>
      {/* no line over the second one */}
      <Bloom id="bloom" aria-label="Bloom" style={size} feed={part => ({ ...box(part), turn, length: 1, stages: 4, lines, low: 0, high: 10, at: t => [2 + Math.sin(t), 5, 8, 1, 3, 4, 6, 7].slice(0, lines) })} onPartchange={e => { const { stage, line } = e.detail; setPick({ stage, line: lines === 3 ? Math.min(1, line) : line }); }}>
        <BloomSurface /><BloomStage aria-label="Stage" value={pick.stage + 1} /><BloomLine aria-label="Line" value={pick.line + 1} />
      </Bloom>
      <Strip id="strip" aria-label="Strip" style={size} feed={part => ({ ...box(part), low: 45, high: 62, notes, name: step => `note ${step}` })}><StripNotes><StripEntry><StripNote>-</StripNote></StripEntry></StripNotes></Strip>
      {scene && <Scenes id="scene-canvas" style={size} scenes={{ stage, fade: 0, read: () => { (known.reads as number)++; return { name: scene, colours: [[0, 0, 0]] }; }, drawings: { red: () => { known.drawn = 'red'; }, blue: () => { known.drawn = 'blue'; } } }} />}
      <Sphere id="sphere" aria-label="Garden" fill={{ points: POINTS, groups: [{ id: 'leaf', name: 'Leaves' }], links: [['basil', 'sage']] }} select={id} onPartchange={e => { if (e.detail.phase !== 'group' && e.detail.id !== 'basil') setId(e.detail.id); }}>
        <SphereTitle>Garden</SphereTitle><SphereNote>Tap</SphereNote>
        <SphereStage style={{ height: 300 }}><SphereBall /><SphereGrip /><SphereNames /><SphereMark /><SphereList /></SphereStage>
      </Sphere>
      {/* never over the middle */}
      <TouchPad id="pad" aria-label="Pad" onPartchange={e => { const { x, y } = e.detail; setAt({ x, y: Math.min(50, y) }); }}>
        <TouchPadSurface style={{ height: 200 }}><TouchPadFinger /><TouchPadX aria-label="Tone" value={at.x} /><TouchPadY aria-label="Edge" value={at.y} /></TouchPadSurface>
      </TouchPad>
      <TouchPad id="tune" aria-label="Tune" onPartchange={e => { known.lane = e.detail.lane; }}>
        <TouchPadSurface style={{ height: 200 }}>{(low ? ['C', 'D', 'E'] : ['F', 'G']).map(note => <TouchPadLane key={note} data-value={note} data-wide={note === 'C'}><TouchPadName>{note}</TouchPadName></TouchPadLane>)}<TouchPadFinger /><TouchPadX aria-label="Force" defaultValue={50} /><TouchPadY aria-label="Note" step="any" defaultValue={0} /></TouchPadSurface>
      </TouchPad>
      <Upload><Field><FieldLabel htmlFor="bills">Bills</FieldLabel><UploadArea><FieldInput id="bills" type="file" multiple onChange={e => { known.files = [...e.currentTarget.files!].map(f => f.name); }} /></UploadArea></Field><UploadRows aria-label="Files"><UploadRow hidden><Progress><ProgressLabel as="span">-</ProgressLabel><ProgressBar max={100} value={0} /></Progress><UploadRemove aria-label="Remove" /></UploadRow></UploadRows></Upload>
      <Handpan id="pan" ref={pan} aria-label="Handpan" onPartchange={e => { known.note = e.detail.value; }}><HandpanField data-centre value="50"><HandpanNote>D</HandpanNote></HandpanField><HandpanField value="57"><HandpanNote>A</HandpanNote></HandpanField></Handpan>
    </>
  );
}
createRoot(document.querySelector('#root')!).render(<StrictMode><App /></StrictMode>);
Object.assign(window, { known, ready: true });
