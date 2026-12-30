// Made by ui/react.mjs from parts/edit-in-place.html. Do not edit.
import { EditInPlace, EditInPlaceCancel, EditInPlaceDone, EditInPlaceEdit, EditInPlaceFailed, EditInPlaceNone, EditInPlaceSaid, EditInPlaceSave, EditInPlaceShow, EditInPlaceSign, EditInPlaceStart, EditInPlaceWords } from './lib/react/edit-in-place.js';
import { Field, FieldError, FieldHint, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  return (
    <>
      <EditInPlace>
        <Field>
          <FieldLabel htmlFor="company">Company</FieldLabel>
          <EditInPlaceShow>
            <EditInPlaceWords>North Mill</EditInPlaceWords>
            <EditInPlaceNone hidden>No company yet</EditInPlaceNone>
            <EditInPlaceSign role="img" aria-label="Change" />
          </EditInPlaceShow>
          <EditInPlaceEdit hidden>
            <FieldInput id="company" type="text" defaultValue="North Mill" required maxLength={60} autoComplete="off" />
            <EditInPlaceSave aria-label="Save" />
            <EditInPlaceCancel aria-label="Cancel" />
          </EditInPlaceEdit>
          <FieldHint>As it stands on the bill</FieldHint>
          <FieldError hidden>Write the name of the company</FieldError>
          <EditInPlaceSaid role="status">
            <EditInPlaceStart hidden>Saving</EditInPlaceStart>
            <EditInPlaceDone hidden>Saved</EditInPlaceDone>
            <EditInPlaceFailed hidden>Not saved. Your words are still here</EditInPlaceFailed>
          </EditInPlaceSaid>
        </Field>
      </EditInPlace>
      <EditInPlace>
        <Field>
          <FieldLabel htmlFor="contact">Contact</FieldLabel>
          <EditInPlaceShow hidden>
            <EditInPlaceWords>Front desk</EditInPlaceWords>
            <EditInPlaceSign role="img" aria-label="Change" />
          </EditInPlaceShow>
          <EditInPlaceEdit>
            <FieldInput id="contact" type="text" defaultValue="Front desk" autoComplete="off" />
            <EditInPlaceSave aria-label="Save" />
            <EditInPlaceCancel aria-label="Cancel" />
          </EditInPlaceEdit>
          <FieldError hidden>Write a name</FieldError>
        </Field>
      </EditInPlace>
    </>
  );
}
