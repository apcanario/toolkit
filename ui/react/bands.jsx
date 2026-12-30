// Made by ui/react.mjs from instruments/bands.html. Do not edit.
import { Bands, BandsField, BandsNote, BandsOctave } from './lib/react/bands.js';

export function Example() {
  return (
    <Bands aria-label="Handpan, D Kurd, as a strip">
      <BandsField value="69" aria-keyshortcuts="9">
        <BandsNote>A</BandsNote>
        <BandsOctave>4</BandsOctave>
      </BandsField>
      <BandsField value="67" aria-keyshortcuts="8">
        <BandsNote>G</BandsNote>
        <BandsOctave>4</BandsOctave>
      </BandsField>
      <BandsField value="65" aria-keyshortcuts="7">
        <BandsNote>F</BandsNote>
        <BandsOctave>4</BandsOctave>
      </BandsField>
      <BandsField value="64" aria-keyshortcuts="6">
        <BandsNote>E</BandsNote>
        <BandsOctave>4</BandsOctave>
      </BandsField>
      <BandsField value="62" aria-keyshortcuts="5">
        <BandsNote>D</BandsNote>
        <BandsOctave>4</BandsOctave>
      </BandsField>
      <BandsField value="60" aria-keyshortcuts="4">
        <BandsNote>C</BandsNote>
        <BandsOctave>4</BandsOctave>
      </BandsField>
      <BandsField value="58" aria-keyshortcuts="3">
        <BandsNote>B♭</BandsNote>
        <BandsOctave>3</BandsOctave>
      </BandsField>
      <BandsField value="57" aria-keyshortcuts="2">
        <BandsNote>A</BandsNote>
        <BandsOctave>3</BandsOctave>
      </BandsField>
      <BandsField value="50" aria-keyshortcuts="1">
        <BandsNote>D</BandsNote>
        <BandsOctave>3</BandsOctave>
      </BandsField>
    </Bands>
  );
}
