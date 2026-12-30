// Made by ui/react.mjs from parts/continue.html. Do not edit.
import { Continue, ContinueFirst, ContinueLink, ContinueSay, ContinueStart, ContinueWords } from './lib/react/continue.js';

export function Example() {
  return (
    <Continue>
      <ContinueLink href="#walls">
        <ContinueSay>{"Continue "}</ContinueSay>
        <ContinueWords>7 The walls</ContinueWords>
      </ContinueLink>
      <ContinueStart href="#land" hidden>
        <ContinueSay>{"Begin "}</ContinueSay>
        <ContinueFirst>1 The land</ContinueFirst>
      </ContinueStart>
    </Continue>
  );
}
