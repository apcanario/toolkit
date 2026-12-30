// Made by ui/react.mjs from instruments/ladder.html. Do not edit.
import { Ladder, LadderHere, LadderScroll, LadderStages } from './lib/react/ladder.js';

const DATA = { at: 'coil', stages: [{ id: 'pinch', name: 'Pinch pot', about: 'One lump, two thumbs.', asks: ['A bowl that stands'] }, { id: 'coil', name: 'Coil pot', about: 'Long rolls, one on the other.', asks: ['A vase as high as a hand'] }] };

export function Example() {
  return (
    <Ladder aria-label="Pottery course" fill={DATA}>
      <LadderScroll>
        <LadderHere />
        <LadderStages />
      </LadderScroll>
    </Ladder>
  );
}
