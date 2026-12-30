// Made by ui/react.mjs from instruments/handpan.html. Do not edit.
import { Handpan, HandpanField, HandpanNote, HandpanOctave, HandpanTuning } from './lib/react/handpan.js';

export function Example() {
  return (
    <Handpan aria-label="Handpan, D Kurd">
      <HandpanTuning>D Kurd</HandpanTuning>
      <HandpanField data-centre value="50" aria-keyshortcuts="1">
        <HandpanNote>D</HandpanNote>
        <HandpanOctave>3</HandpanOctave>
      </HandpanField>
      <HandpanField value="57" aria-keyshortcuts="2">
        <HandpanNote>A</HandpanNote>
        <HandpanOctave>3</HandpanOctave>
      </HandpanField>
      <HandpanField value="58" aria-keyshortcuts="3">
        <HandpanNote>B♭</HandpanNote>
        <HandpanOctave>3</HandpanOctave>
      </HandpanField>
      <HandpanField value="60" aria-keyshortcuts="4">
        <HandpanNote>C</HandpanNote>
        <HandpanOctave>4</HandpanOctave>
      </HandpanField>
      <HandpanField value="62" aria-keyshortcuts="5">
        <HandpanNote>D</HandpanNote>
        <HandpanOctave>4</HandpanOctave>
      </HandpanField>
      <HandpanField value="64" aria-keyshortcuts="6">
        <HandpanNote>E</HandpanNote>
        <HandpanOctave>4</HandpanOctave>
      </HandpanField>
      <HandpanField value="65" aria-keyshortcuts="7">
        <HandpanNote>F</HandpanNote>
        <HandpanOctave>4</HandpanOctave>
      </HandpanField>
      <HandpanField value="67" aria-keyshortcuts="8">
        <HandpanNote>G</HandpanNote>
        <HandpanOctave>4</HandpanOctave>
      </HandpanField>
      <HandpanField value="69" aria-keyshortcuts="9">
        <HandpanNote>A</HandpanNote>
        <HandpanOctave>4</HandpanOctave>
      </HandpanField>
    </Handpan>
  );
}
