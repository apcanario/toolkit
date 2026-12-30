// Made by ui/react.mjs from instruments/task-cards.html. Do not edit.
import { TaskCards, TaskCardsCards } from './lib/react/task-cards.js';

const DATA = { tasks: [{ id: 'belt', name: 'Change the belt', length: '40 min', text: 'The old one has cracks.', steps: ['Take the cover off.', 'Put the new one on.'] }], open: [] };

export function Example() {
  return (
    <TaskCards aria-label="Tasks" fill={DATA}>
      <TaskCardsCards />
    </TaskCards>
  );
}
