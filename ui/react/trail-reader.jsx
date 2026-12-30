// Made by ui/react.mjs from instruments/trail-reader.html. Do not edit.
import { TrailReader, TrailReaderBack, TrailReaderBeside, TrailReaderBody, TrailReaderClose, TrailReaderKind, TrailReaderStage, TrailReaderTold, TrailReaderTop } from './lib/react/trail-reader.js';

export function Example() {
  return (
    <TrailReaderStage>
      <TrailReaderBeside />
      <TrailReader aria-label="Page" hidden>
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
