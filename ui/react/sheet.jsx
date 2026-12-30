// Made by ui/react.mjs from parts/sheet.html. Do not edit.
import { useState } from 'react';
import { Button } from './lib/react/button.js';
import { Sheet, SheetBody, SheetClose, SheetHeading } from './lib/react/sheet.js';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" data-el="opener" aria-haspopup="dialog" onClick={() => setOpen(true)}>Open sheet</Button>
      <Sheet id="sheet" shown={open} onClose={() => setOpen(false)}>
        <SheetHeading>Settings</SheetHeading>
        <SheetClose data-part="button">Done</SheetClose>
        <SheetBody>
          <p data-el="text">This sheet stays open when the look changes. So do the words and the focus.</p>
          <label data-el="label" htmlFor="words">The words</label>
          <input data-el="field" id="words" type="text" defaultValue="Slow water" autoComplete="off" />
          <Button type="button" data-el="next" data-kind="main">Next look</Button>
        </SheetBody>
      </Sheet>
    </>
  );
}
