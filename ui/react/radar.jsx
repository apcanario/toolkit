// Made by ui/react.mjs from instruments/radar.html. Do not edit.
import { useState } from 'react';
import { Radar, RadarMark, RadarSurface } from './lib/react/radar.js';

const DATA = part => ({ w: part.clientWidth, h: part.clientHeight, rings: [[0], [0.1, 0.6], [0.3], [0.2, 0.7], [0.5, 0.9]] });

export function Example() {
  const [on, setOn] = useState([true, false, false, false, false, false, false, false]);
  return (
    <Radar
      aria-label="Radar: five rings and eight marks"
      feed={DATA}
      onPartchange={e => setOn(all => all.map((was, i) => i === e.detail.index ? e.detail.on : was))}
    >
      <RadarSurface />
      <RadarMark aria-label="Mark 1" aria-pressed={on[0]} />
      <RadarMark aria-label="Mark 2" aria-pressed={on[1]} />
      <RadarMark aria-label="Mark 3" aria-pressed={on[2]} />
      <RadarMark aria-label="Mark 4" aria-pressed={on[3]} />
      <RadarMark aria-label="Mark 5" aria-pressed={on[4]} />
      <RadarMark aria-label="Mark 6" aria-pressed={on[5]} />
      <RadarMark aria-label="Mark 7" aria-pressed={on[6]} />
      <RadarMark aria-label="Mark 8" aria-pressed={on[7]} />
    </Radar>
  );
}
