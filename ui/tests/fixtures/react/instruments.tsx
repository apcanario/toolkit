// The instruments that draw on a canvas, in an app that changes their data and answers with its own values: lib-react.spec.ts.
import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { stage } from './engines/stage.js';
import { play } from './lib/instruments/handpan.js';
import { Bloom, BloomLine, BloomStage, BloomSurface } from './lib/react/bloom.js';
import { Handpan, HandpanField, HandpanNote } from './lib/react/handpan.js';
import { Radar, RadarMark, RadarSurface } from './lib/react/radar.js';
import { Scenes } from './lib/react/scenes.js';
import { Sphere, SphereBall, SphereGrip, SphereList, SphereMark, SphereNames, SphereNote, SphereStage, SphereTitle } from './lib/react/sphere.js';
import { Strip, StripEntry, StripNote, StripNotes } from './lib/react/strip.js';
import { TouchPad, TouchPadFinger, TouchPadSurface, TouchPadX, TouchPadY } from './lib/react/touch-pad.js';

const known: Record<string, unknown> = { reads: 0, drawn: '' }, size = { width: 300, height: 200 }, box = (part: Element) => ({ w: part.clientWidth, h: part.clientHeight });
const POINTS = [{ id: 'basil', name: 'Basil', group: 'leaf', named: true }, { id: 'sage', name: 'Sage', group: 'leaf', named: true }];

function App() {
  const [on, setOn] = useState([false, false, false, false]), [dots, setDots] = useState([0]), [pick, setPick] = useState({ stage: 0, line: 0 }), [turn, setTurn] = useState(2.5), [notes, setNotes] = useState([48]);
  const [scene, setScene] = useState<string | null>('red'), [id, setId] = useState<string | number | null>(null), [at, setAt] = useState({ x: 70, y: 20 }), pan = useRef<HTMLElement>(null);
  Object.assign(known, { on, pick, id, at });
  return (
    <>
      <button id="dots" onClick={() => setDots([0.25, 0.5])}>Dots</button>
      <button id="turn" onClick={() => setTurn(3)}>Turn</button>
      <button id="pick" onClick={() => setPick({ stage: 1, line: 1 })}>Pick</button>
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
      <Bloom id="bloom" aria-label="Bloom" style={size} feed={part => ({ ...box(part), turn, length: 1, stages: 4, lines: 3, low: 0, high: 10, at: t => [2 + Math.sin(t), 5, 8] })} onPartchange={e => { const { stage, line } = e.detail; setPick({ stage, line: Math.min(1, line) }); }}>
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
      <Handpan id="pan" ref={pan} aria-label="Handpan" onPartchange={e => { known.note = e.detail.value; }}><HandpanField data-centre value="50"><HandpanNote>D</HandpanNote></HandpanField><HandpanField value="57"><HandpanNote>A</HandpanNote></HandpanField></Handpan>
    </>
  );
}
createRoot(document.querySelector('#root')!).render(<StrictMode><App /></StrictMode>);
Object.assign(window, { known, ready: true });
