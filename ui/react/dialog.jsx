// Made by ui/react.mjs from parts/dialog.html. Do not edit.
import { Button } from './lib/react/button.js';
import { Dialog, DialogAct, DialogBody, DialogClose, DialogFoot, DialogHead, DialogHeading, DialogText } from './lib/react/dialog.js';
import { Field, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  return (
    <>
      <Button data-el="opener" data-opens="new-customer">New customer</Button>
      <Dialog id="new-customer">
        <DialogHead>
          <DialogHeading>New customer</DialogHeading>
          <DialogClose aria-label="Close" />
        </DialogHead>
        <DialogBody>
          <DialogText>The number of the customer comes by itself.</DialogText>
          <Field>
            <FieldLabel htmlFor="customer-name">Name</FieldLabel>
            <FieldInput id="customer-name" />
          </Field>
        </DialogBody>
        <DialogFoot>
          <DialogClose data-part="button">Cancel</DialogClose>
          <DialogAct data-kind="main">Save</DialogAct>
        </DialogFoot>
      </Dialog>
      <Button data-el="opener" data-opens="delete-customer">Delete</Button>
      <Dialog id="delete-customer" role="alertdialog" data-wide="small">
        <DialogHead>
          <DialogHeading>Delete Mill Bakery?</DialogHeading>
        </DialogHead>
        <DialogBody>
          <DialogText>Its 41 invoices go away too, and nobody can bring them back.</DialogText>
        </DialogBody>
        <DialogFoot>
          <DialogClose data-part="button">Keep it</DialogClose>
          <DialogAct data-kind="danger">Delete it</DialogAct>
        </DialogFoot>
      </Dialog>
    </>
  );
}
