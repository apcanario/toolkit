// Made by ui/react.mjs from parts/waiting.html. Do not edit.
import { Waiting, WaitingDone, WaitingFailed, WaitingSaid, WaitingSign, WaitingStart } from './lib/react/waiting.js';

export function Example() {
  return (
    <>
      <Waiting data-is="work">
        <WaitingSign aria-hidden="true" />
        <WaitingSaid role="status">
          <WaitingStart>Looking for the address</WaitingStart>
          <WaitingDone hidden>The address is there</WaitingDone>
          <WaitingFailed hidden>No answer. Try it again</WaitingFailed>
        </WaitingSaid>
      </Waiting>
      <Waiting data-is="work" data-area>
        <WaitingSign aria-hidden="true" />
        <WaitingSaid role="status">
          <WaitingStart>The invoices are on their way</WaitingStart>
          <WaitingDone hidden>12 invoices are there</WaitingDone>
          <WaitingFailed hidden>The invoices did not come. Load them again</WaitingFailed>
        </WaitingSaid>
      </Waiting>
    </>
  );
}
