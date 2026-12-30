// Made by ui/react.mjs from instruments/touch-pad.html. Do not edit.
import { useState } from 'react';
import { TouchPad, TouchPadFinger, TouchPadSurface, TouchPadX, TouchPadXLabel, TouchPadXValue, TouchPadY, TouchPadYLabel, TouchPadYValue } from './lib/react/touch-pad.js';

export function Example() {
  const [x, setX] = useState(70), [y, setY] = useState(20);
  return (
    <TouchPad aria-label="Filter" data-release="stay" onPartchange={e => { setX(e.detail.x); setY(e.detail.y); }}>
      <TouchPadSurface>
        <TouchPadFinger />
        <TouchPadXLabel>Tone</TouchPadXLabel>
        <TouchPadXValue>70</TouchPadXValue>
        <TouchPadYLabel>Edge</TouchPadYLabel>
        <TouchPadYValue>20</TouchPadYValue>
        <TouchPadX min="0" max="100" value={x} />
        <TouchPadY min="0" max="100" value={y} />
      </TouchPadSurface>
    </TouchPad>
  );
}
