// Made by ui/react.mjs from instruments/bloom.html. Do not edit.
import { useState } from 'react';
import { Bloom, BloomLine, BloomStage, BloomSurface } from './lib/react/bloom.js';

const DATA = part => ({ w: part.clientWidth, h: part.clientHeight, turn: 2.5, length: 1, stages: 6, lines: 4, low: 45, high: 70, at: turn => [48, 55, 60, 64].map((note, i) => note + 2 * Math.sin(turn + i)) });

export function Example() {
  const [stage, setStage] = useState(-1), [line, setLine] = useState(-1);
  return (
    <Bloom aria-label="Six chords, one line for each voice" feed={DATA} onPartchange={e => { setStage(e.detail.stage); setLine(e.detail.line); }}>
      <BloomSurface />
      <BloomStage min="0" max="6" aria-label="Stage" data-text={"{value} of {max}"} data-none="none" value={stage + 1} />
      <BloomLine min="0" max="8" aria-label="Voice" data-text={"{value} of {max}"} data-none="all" value={line + 1} />
    </Bloom>
  );
}
