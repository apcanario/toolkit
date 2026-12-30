// Made by ui/react.mjs from instruments/ladder.html. Do not edit.
import { Ladder, LadderHere, LadderScroll, LadderStages } from './lib/react/ladder.js';

export function Example() {
  return (
    <Ladder aria-label="Pottery course">
      <LadderScroll>
        <LadderHere />
        <LadderStages />
      </LadderScroll>
    </Ladder>
  );
}
