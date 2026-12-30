// Made by ui/react.mjs from instruments/thread.html. Do not edit.
import { Thread, ThreadHead, ThreadTitle, ThreadTurn, ThreadYears } from './lib/react/thread.js';

const DATA = { groups: [{ id: 'trees', name: 'Trees' }], items: [{ id: 'pear', date: '2024-03-02', name: 'The pear tree', group: 'trees' }, { id: 'elder', date: '2025-09-14', name: 'The black elder', group: 'trees' }] };

export function Example() {
  return (
    <Thread aria-label="Garden diary" data-gaps fill={DATA}>
      <ThreadHead>
        <ThreadTitle>Diary</ThreadTitle>
        <ThreadTurn>Oldest first</ThreadTurn>
      </ThreadHead>
      <ThreadYears />
    </Thread>
  );
}
