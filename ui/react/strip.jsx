// Made by ui/react.mjs from instruments/strip.html. Do not edit.
import { Strip, StripEntry, StripNote, StripNotes } from './lib/react/strip.js';

const DATA = part => ({ w: part.clientWidth, h: part.clientHeight, low: 45, high: 62, notes: [48, 52, 57, 62, 45], name: step => `${['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][step % 12]}${Math.floor(step / 12) - 1}` });

export function Example() {
  return (
    <Strip aria-label="The notes that sound" feed={DATA}>
      <StripNotes role="list">
        <StripEntry>
          {"Voice 1 "}
          <StripNote>C3</StripNote>
        </StripEntry>
        <StripEntry>
          {"Voice 2 "}
          <StripNote>E3</StripNote>
        </StripEntry>
        <StripEntry>
          {"Voice 3 "}
          <StripNote>A3</StripNote>
        </StripEntry>
        <StripEntry>
          {"Voice 4 "}
          <StripNote>D4</StripNote>
        </StripEntry>
        <StripEntry data-other>
          {"Bass "}
          <StripNote>A1</StripNote>
        </StripEntry>
      </StripNotes>
    </Strip>
  );
}
