// Made by ui/react.mjs from parts/several-notes.html. Do not edit.
import { Button } from './lib/react/button.js';
import { SeveralNotes, SeveralNotesAction, SeveralNotesBox, SeveralNotesClose, SeveralNotesLess, SeveralNotesList, SeveralNotesMore, SeveralNotesNote, SeveralNotesRest, SeveralNotesText, SeveralNotesTold } from './lib/react/several-notes.js';

export function Example() {
  return (
    <>
      <Button type="button" data-el="opener" data-notes="news" data-text="Milk is off the list" data-value="milk">Take milk off</Button>
      <SeveralNotes id="news" aria-label="Notes">
        <SeveralNotesTold role="status" />
        <SeveralNotesBox>
          <SeveralNotesList role="list">
            <SeveralNotesNote hidden>
              <SeveralNotesText />
              <SeveralNotesAction>Undo</SeveralNotesAction>
              <SeveralNotesClose aria-label="Close" />
            </SeveralNotesNote>
            <SeveralNotesNote hidden>
              <SeveralNotesText />
              <SeveralNotesAction>Undo</SeveralNotesAction>
              <SeveralNotesClose aria-label="Close" />
            </SeveralNotesNote>
            <SeveralNotesNote hidden>
              <SeveralNotesText />
              <SeveralNotesAction>Undo</SeveralNotesAction>
              <SeveralNotesClose aria-label="Close" />
            </SeveralNotesNote>
          </SeveralNotesList>
          <SeveralNotesRest aria-expanded="false" hidden>
            <SeveralNotesMore data-text={"{count} more"} />
            <SeveralNotesLess hidden>Show fewer</SeveralNotesLess>
          </SeveralNotesRest>
        </SeveralNotesBox>
      </SeveralNotes>
    </>
  );
}
