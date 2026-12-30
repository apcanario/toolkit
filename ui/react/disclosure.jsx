// Made by ui/react.mjs from parts/disclosure.html. Do not edit.
import { useState } from 'react';
import { Disclosure, DisclosureBody, DisclosureSummary } from './lib/react/disclosure.js';

export function Example() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Disclosure name="more" open={open} onPartchange={e => setOpen(e.detail.open)}>
        <DisclosureSummary>Sound</DisclosureSummary>
        <DisclosureBody>Rain, wind and the sea, in any mix.</DisclosureBody>
      </Disclosure>
      <Disclosure name="more">
        <DisclosureSummary>Motion</DisclosureSummary>
        <DisclosureBody>The light moves with each note.</DisclosureBody>
      </Disclosure>
    </>
  );
}
