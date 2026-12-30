// Made by ui/react.mjs from parts/move-by-hand.html. Do not edit.
import { MoveByHand, MoveByHandDown, MoveByHandEnd, MoveByHandHandle, MoveByHandList, MoveByHandName, MoveByHandRow, MoveByHandTold, MoveByHandUp } from './lib/react/move-by-hand.js';

export function Example() {
  return (
    <MoveByHand>
      <MoveByHandList role="list" aria-label="Work of today">
        <MoveByHandRow data-value="glaze">
          <MoveByHandHandle aria-label="Move Glaze the bowls" />
          <MoveByHandName>Glaze the bowls</MoveByHandName>
          <MoveByHandEnd>2 h</MoveByHandEnd>
          <MoveByHandUp aria-label="Glaze the bowls: up" />
          <MoveByHandDown aria-label="Glaze the bowls: down" />
        </MoveByHandRow>
        <MoveByHandRow data-value="oven">
          <MoveByHandHandle aria-label="Move Heat the oven" />
          <MoveByHandName>Heat the oven</MoveByHandName>
          <MoveByHandEnd>40 min</MoveByHandEnd>
          <MoveByHandUp aria-label="Heat the oven: up" />
          <MoveByHandDown aria-label="Heat the oven: down" />
        </MoveByHandRow>
        <MoveByHandRow data-value="boxes">
          <MoveByHandHandle aria-label="Move Fold the boxes" />
          <MoveByHandName>Fold the boxes</MoveByHandName>
          <MoveByHandEnd>1 h</MoveByHandEnd>
          <MoveByHandUp aria-label="Fold the boxes: up" />
          <MoveByHandDown aria-label="Fold the boxes: down" />
        </MoveByHandRow>
        <MoveByHandRow data-value="van">
          <MoveByHandHandle aria-label="Move Load the van" />
          <MoveByHandName>Load the van</MoveByHandName>
          <MoveByHandEnd>20 min</MoveByHandEnd>
          <MoveByHandUp aria-label="Load the van: up" />
          <MoveByHandDown aria-label="Load the van: down" />
        </MoveByHandRow>
      </MoveByHandList>
      <MoveByHandTold
        data-taken={"{name} is in your hand, place {at} of {total}"}
        data-text={"Place {at} of {total}"}
        data-put={"{name} is at place {at} of {total} now, it was at {from}"}
        data-back={"{name} is back at place {at}"}
      />
    </MoveByHand>
  );
}
