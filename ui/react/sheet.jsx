// Made by ui/react.mjs from parts/sheet.html. Do not edit.
import { Button } from './lib/react/button.js';
import { Sheet, SheetBody, SheetClose, SheetHeading } from './lib/react/sheet.js';

export function Example() {
  return (
    <>
      <Button data-el="opener" data-opens="sheet">Open sheet</Button>
      <Sheet id="sheet">
        <SheetHeading>Settings</SheetHeading>
        <SheetClose>Done</SheetClose>
        <SheetBody>
          <p data-el="text">This sheet stays open when the look changes. So do the words and the focus.</p>
          <label data-el="label" htmlFor="words">The words</label>
          <input data-el="field" id="words" type="text" defaultValue="Slow water" autoComplete="off" />
          <Button data-el="next" data-kind="main">Next look</Button>
        </SheetBody>
      </Sheet>
    </>
  );
}
