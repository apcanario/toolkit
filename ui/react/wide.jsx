// Made by ui/react.mjs from parts/wide.html. Do not edit.
import { Wide, WideCue, WideDrawing } from './lib/react/wide.js';

export function Example() {
  return (
    <>
      <Wide aria-label="The way of the river">
        <WideDrawing>
          <li>
            <b>Spring</b>
            {" 0 km"}
          </li>
          <li>
            <b>Gorge</b>
            {" 14 km"}
          </li>
          <li>
            <b>Mill</b>
            {" 31 km"}
          </li>
          <li>
            <b>Town</b>
            {" 52 km"}
          </li>
          <li>
            <b>Marsh</b>
            {" 70 km"}
          </li>
          <li>
            <b>Sea</b>
            {" 88 km"}
          </li>
        </WideDrawing>
      </Wide>
      <WideCue hidden>Scroll sideways for the whole river</WideCue>
    </>
  );
}
