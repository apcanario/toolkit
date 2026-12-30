// Made by ui/react.mjs from instruments/queued-switch.html. Do not edit.
import { QueuedSwitch, QueuedSwitchChannel, QueuedSwitchLabel, QueuedSwitchState, QueuedSwitchSwitch, QueuedSwitchWords } from './lib/react/queued-switch.js';

export function Example() {
  return (
    <QueuedSwitch data-words="Off|On|Next bar" aria-label="Instruments">
      <QueuedSwitchChannel>
        <QueuedSwitchSwitch aria-checked="true">
          <i data-lamp="" />
        </QueuedSwitchSwitch>
        <QueuedSwitchWords>
          <QueuedSwitchLabel>Drums</QueuedSwitchLabel>
          <QueuedSwitchState>On</QueuedSwitchState>
        </QueuedSwitchWords>
      </QueuedSwitchChannel>
      <QueuedSwitchChannel>
        <QueuedSwitchSwitch aria-checked="false">
          <i data-lamp="" />
        </QueuedSwitchSwitch>
        <QueuedSwitchWords>
          <QueuedSwitchLabel>Bass</QueuedSwitchLabel>
          <QueuedSwitchState>Off</QueuedSwitchState>
        </QueuedSwitchWords>
      </QueuedSwitchChannel>
      <QueuedSwitchChannel data-waiting="on">
        <QueuedSwitchSwitch aria-checked="false">
          <i data-lamp="" />
        </QueuedSwitchSwitch>
        <QueuedSwitchWords>
          <QueuedSwitchLabel>Keys</QueuedSwitchLabel>
          <QueuedSwitchState>Next bar</QueuedSwitchState>
        </QueuedSwitchWords>
      </QueuedSwitchChannel>
      <QueuedSwitchChannel data-waiting="off">
        <QueuedSwitchSwitch aria-checked="true">
          <i data-lamp="" />
        </QueuedSwitchSwitch>
        <QueuedSwitchWords>
          <QueuedSwitchLabel>Voice</QueuedSwitchLabel>
          <QueuedSwitchState>Next bar</QueuedSwitchState>
        </QueuedSwitchWords>
      </QueuedSwitchChannel>
    </QueuedSwitch>
  );
}
