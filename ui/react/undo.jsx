// Made by ui/react.mjs from parts/undo.html. Do not edit.
import { Undo, UndoBack, UndoForward, UndoSaid } from './lib/react/undo.js';

export function Example() {
  return (
    <Undo aria-label="Steps">
      <UndoBack data-sign="back" aria-disabled="true">Undo</UndoBack>
      <UndoForward data-sign="forward" aria-disabled="true">Redo</UndoForward>
      <UndoSaid
        data-undone={"Undone: {step}"}
        data-redone={"Redone: {step}"}
        data-first="Nothing more to undo"
        data-last="Nothing more to redo"
        data-failed={"That did not work: {step}"}
      />
    </Undo>
  );
}
