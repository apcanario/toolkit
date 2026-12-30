// Made by ui/react.mjs from parts/pager.html. Do not edit.
import { Pager, PagerOutput, PagerStep } from './lib/react/pager.js';

export function Example() {
  return (
    <Pager data-at="2" data-count="5" data-text={"{at} of {count}"} aria-label="Page">
      <PagerStep data-step="-1" aria-label="Page before" />
      <PagerOutput>2 of 5</PagerOutput>
      <PagerStep data-step="1" aria-label="Page after" />
    </Pager>
  );
}
