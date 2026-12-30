// Made by ui/react.mjs from instruments/thread.html. Do not edit.
import { Thread, ThreadHead, ThreadTitle, ThreadTurn, ThreadYears } from './lib/react/thread.js';

export function Example() {
  return (
    <Thread aria-label="Garden diary" data-gaps>
      <ThreadHead>
        <ThreadTitle>Diary</ThreadTitle>
        <ThreadTurn>Oldest first</ThreadTurn>
      </ThreadHead>
      <ThreadYears />
    </Thread>
  );
}
