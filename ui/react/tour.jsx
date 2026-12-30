// Made by ui/react.mjs from parts/tour.html. Do not edit.
import { useState } from 'react';
import { Tour, TourBack, TourClose, TourCount, TourDone, TourFoot, TourForward, TourHead, TourHeading, TourOpener, TourStep, TourSteps, TourText, TourThing } from './lib/react/tour.js';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TourOpener data-opens="round" id="show-round">Tour</TourOpener>
      <TourThing data-kind="main" id="new-order">New order</TourThing>
      <Tour id="round" shown={open} onPartchange={e => { if (e.detail.open !== undefined) setOpen(e.detail.open); }}>
        <TourHead>
          <TourCount data-text={"{at} of {all}"} />
          <TourClose aria-label="End the tour" />
        </TourHead>
        <TourSteps>
          <TourStep data-value="welcome">
            <TourHeading>Three things to know</TourHeading>
            <TourText>It takes less than a minute. Escape ends it.</TourText>
          </TourStep>
          <TourStep data-about="new-order" hidden>
            <TourHeading>An order begins here</TourHeading>
            <TourText>It is saved as you write, so you can leave it half done.</TourText>
          </TourStep>
          <TourStep data-about="show-round" hidden>
            <TourHeading>See this again</TourHeading>
            <TourText>The tour stays behind this button.</TourText>
          </TourStep>
        </TourSteps>
        <TourFoot>
          <TourBack>Back</TourBack>
          <TourForward data-kind="main">Next</TourForward>
          <TourDone data-kind="main" hidden>Done</TourDone>
        </TourFoot>
      </Tour>
    </>
  );
}
