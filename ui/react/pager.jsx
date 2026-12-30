// Made by ui/react.mjs from parts/pager.html. Do not edit.
import { useState } from 'react';
import { Pager, PagerOutput, PagerStep } from './lib/react/pager.js';

export function Example() {
  const [at, setAt] = useState(2);
  return (
    <Pager data-count="5" data-text={"{at} of {count}"} aria-label="Page" data-at={at} onPartchange={e => setAt(e.detail.at)}>
      <PagerStep data-step="-1" aria-label="Page before" />
      <PagerOutput>2 of 5</PagerOutput>
      <PagerStep data-step="1" aria-label="Page after" />
    </Pager>
  );
}
