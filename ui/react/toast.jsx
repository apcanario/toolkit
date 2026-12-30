// Made by ui/react.mjs from parts/toast.html. Do not edit.
import { Button } from './lib/react/button.js';
import { Toast, ToastAction, ToastClose, ToastNote, ToastText } from './lib/react/toast.js';

export function Example() {
  return (
    <>
      <Button type="button" data-el="opener" data-toasts="saved" data-text="Saved to Friday">Save</Button>
      <Toast id="saved">
        <ToastNote>
          <ToastText>Saved</ToastText>
          <ToastAction data-part="button">Undo</ToastAction>
          <ToastClose data-part="button" data-kind="quiet" data-sign="cross" aria-label="Close" />
        </ToastNote>
      </Toast>
    </>
  );
}
