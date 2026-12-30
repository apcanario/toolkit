// Made by ui/react.mjs from instruments/trail-reader.html. Do not edit.
import { TrailReader, TrailReaderBack, TrailReaderBeside, TrailReaderBody, TrailReaderClose, TrailReaderKind, TrailReaderStage, TrailReaderTold, TrailReaderTop } from './lib/react/trail-reader.js';

const DATA = { draw: (id, body) => { body.append(`This is the page of ${id}.`); return { name: id === 'flour' ? 'Flour' : 'Leaven', kind: 'Basics' }; } };

export function Example() {
  return (
    <TrailReaderStage>
      <TrailReaderBeside />
      <TrailReader aria-label="Page" hidden fill={DATA}>
        <TrailReaderTop>
          <TrailReaderBack aria-label="Back" aria-disabled="true" />
          <TrailReaderKind />
          <TrailReaderClose aria-label="Close" />
        </TrailReaderTop>
        <TrailReaderTold role="status" />
        <TrailReaderBody tabIndex={0} />
      </TrailReader>
    </TrailReaderStage>
  );
}
