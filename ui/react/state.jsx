// Made by ui/react.mjs from parts/state.html. Do not edit.
import { State, StateGroup } from './lib/react/state.js';

export function Example() {
  return (
    <StateGroup aria-label="What an invoice can be">
      <State>Draft</State>
      <State data-kind="info">New</State>
      <State data-kind="work">On its way</State>
      <State data-kind="success">Paid</State>
      <State data-kind="warning">Due soon</State>
      <State data-kind="fault">Late</State>
    </StateGroup>
  );
}
