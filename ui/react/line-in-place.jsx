// Made by ui/react.mjs from instruments/line-in-place.html. Do not edit.
import { LineInPlace, LineInPlaceLines, LineInPlaceMore, LineInPlaceScroll, LineInPlaceTold, LineInPlaceTrouble } from './lib/react/line-in-place.js';

const DATA = { id: 1, lines: id => { const log = ['Wind from the west, four.', 'The horn is broken.', 'A boat came with the part.'].map(text => ({ who: 'Marta', text })), at = Number(id); return { before: log.slice(0, at), line: log[at] ?? { text: '' }, after: log.slice(at + 1), first: true, last: true }; } };

export function Example() {
  return (
    <LineInPlace aria-label="Log of the lighthouse" fill={DATA}>
      <LineInPlaceScroll tabIndex={0}>
        <LineInPlaceLines />
      </LineInPlaceScroll>
      <LineInPlaceTold role="status" />
      <LineInPlaceTrouble />
      <LineInPlaceMore>More of the log</LineInPlaceMore>
    </LineInPlace>
  );
}
