// Made by ui/react.mjs from instruments/line-in-place.html. Do not edit.
import { LineInPlace, LineInPlaceLines, LineInPlaceMore, LineInPlaceScroll, LineInPlaceTold, LineInPlaceTrouble } from './lib/react/line-in-place.js';

export function Example() {
  return (
    <LineInPlace aria-label="Log of the lighthouse">
      <LineInPlaceScroll tabIndex={0}>
        <LineInPlaceLines />
      </LineInPlaceScroll>
      <LineInPlaceTold role="status" />
      <LineInPlaceTrouble />
      <LineInPlaceMore>More of the log</LineInPlaceMore>
    </LineInPlace>
  );
}
