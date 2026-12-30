// Made by ui/react.mjs from instruments/picked-card.html. Do not edit.
import { PickedCard, PickedCardAction, PickedCardActions, PickedCardBack, PickedCardCard, PickedCardEmpty, PickedCardKind, PickedCardLine, PickedCardName, PickedCardNear, PickedCardSaid, PickedCardTag } from './lib/react/picked-card.js';

export function Example() {
  return (
    <PickedCard>
      <PickedCardEmpty>Tap a plant</PickedCardEmpty>
      <PickedCardCard hidden>
        <PickedCardKind>Kind</PickedCardKind>
        <PickedCardName>Name</PickedCardName>
        <PickedCardLine>Line</PickedCardLine>
        <PickedCardNear role="group" aria-label="Near">
          <PickedCardTag hidden>1</PickedCardTag>
          <PickedCardTag hidden>2</PickedCardTag>
          <PickedCardTag hidden>3</PickedCardTag>
          <PickedCardTag hidden>4</PickedCardTag>
          <PickedCardTag hidden>5</PickedCardTag>
          <PickedCardTag hidden>6</PickedCardTag>
        </PickedCardNear>
        <PickedCardActions>
          <PickedCardAction hidden>1</PickedCardAction>
          <PickedCardAction hidden>2</PickedCardAction>
          <PickedCardAction hidden>3</PickedCardAction>
        </PickedCardActions>
        <PickedCardBack aria-label="Close">×</PickedCardBack>
      </PickedCardCard>
      <PickedCardSaid role="status">{" "}</PickedCardSaid>
    </PickedCard>
  );
}
