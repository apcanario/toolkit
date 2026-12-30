// Made by ui/react.mjs from parts/old-notes.html. Do not edit.
import { OldNotes, OldNotesAbout, OldNotesBox, OldNotesFresh, OldNotesGo, OldNotesHeading, OldNotesList, OldNotesNew, OldNotesNone, OldNotesNote, OldNotesOpener, OldNotesSettings, OldNotesText, OldNotesWhen } from './lib/react/old-notes.js';
import { Count, CountNumber, CountWords } from './lib/react/count.js';

export function Example() {
  return (
    <OldNotes>
      <OldNotesOpener data-part="button" popoverTarget="notes-kept">
        {"Notes "}
        <Count data-count="2" data-one="1 new" data-text={"{count} new"}>
          <CountNumber aria-hidden="true">2</CountNumber>
          <CountWords>2 new</CountWords>
        </Count>
      </OldNotesOpener>
      <OldNotesBox id="notes-kept">
        <OldNotesHeading>Notes</OldNotesHeading>
        <OldNotesNone hidden>No notes yet. What the app tells you stands here.</OldNotesNone>
        <OldNotesList role="list" tabIndex={0}>
          <OldNotesNote data-kind="fault" data-value="1042" data-new>
            <OldNotesText>The reminder for invoice 1042 did not go out</OldNotesText>
            <OldNotesAbout>
              <OldNotesFresh>New</OldNotesFresh>
              <OldNotesWhen dateTime="2026-12-28T14:05">28 Dec, 14:05</OldNotesWhen>
            </OldNotesAbout>
            <OldNotesGo href="#1042">Open the invoice</OldNotesGo>
          </OldNotesNote>
          <OldNotesNote data-kind="success" data-value="backup" data-new>
            <OldNotesText>All customers are saved in a file</OldNotesText>
            <OldNotesAbout>
              <OldNotesFresh>New</OldNotesFresh>
              <OldNotesWhen dateTime="2026-12-28T09:12">28 Dec, 09:12</OldNotesWhen>
            </OldNotesAbout>
          </OldNotesNote>
          <OldNotesNote data-value="milk">
            <OldNotesText>Milk is off the list</OldNotesText>
            <OldNotesAbout>
              <OldNotesFresh hidden>New</OldNotesFresh>
              <OldNotesWhen dateTime="2026-12-23T17:40">23 Dec, 17:40</OldNotesWhen>
            </OldNotesAbout>
          </OldNotesNote>
          <OldNotesNote data-kind="warning" data-value="space">
            <OldNotesText>Nearly full: 9 of 10 GB are used</OldNotesText>
            <OldNotesAbout>
              <OldNotesFresh hidden>New</OldNotesFresh>
              <OldNotesWhen dateTime="2026-12-21T08:30">21 Dec, 08:30</OldNotesWhen>
            </OldNotesAbout>
          </OldNotesNote>
        </OldNotesList>
        <OldNotesSettings href="#settings">Choose what you hear of</OldNotesSettings>
        <OldNotesNew>
          <OldNotesNote>
            <OldNotesText />
            <OldNotesAbout>
              <OldNotesFresh>New</OldNotesFresh>
              <OldNotesWhen />
            </OldNotesAbout>
          </OldNotesNote>
        </OldNotesNew>
      </OldNotesBox>
    </OldNotes>
  );
}
