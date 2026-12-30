// Made by ui/react.mjs from parts/popover.html. Do not edit.
import { Popover, PopoverClose, PopoverHeading, PopoverOpener, PopoverText } from './lib/react/popover.js';

export function Example() {
  return (
    <>
      <PopoverOpener data-part="button" popoverTarget="invoice">Invoice 118</PopoverOpener>
      <Popover id="invoice">
        <PopoverHeading>Invoice 118</PopoverHeading>
        <PopoverText>Sent on 3 December. Due in 12 days.</PopoverText>
        <PopoverClose popoverTarget="invoice" popoverTargetAction="hide">Done</PopoverClose>
      </Popover>
    </>
  );
}
