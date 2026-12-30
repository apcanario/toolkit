// Made by ui/react.mjs from parts/help-button.html. Do not edit.
import { Field, FieldInput, FieldLabel } from './lib/react/field.js';
import { HelpButton, HelpButtonBox, HelpButtonLink, HelpButtonOpener, HelpButtonText } from './lib/react/help-button.js';

export function Example() {
  return (
    <Field>
      <FieldLabel htmlFor="vat">VAT number</FieldLabel>
      <FieldInput id="vat" type="text" autoComplete="off" />
      <HelpButton>
        <HelpButtonOpener popoverTarget="vat-help" aria-label="Help: VAT number">?</HelpButtonOpener>
        <HelpButtonBox id="vat-help" data-from="end">
          <HelpButtonText>The tax office gave it to the firm. It stands on each invoice, at the foot.</HelpButtonText>
          <HelpButtonLink href="#vat">Where to find it</HelpButtonLink>
        </HelpButtonBox>
      </HelpButton>
    </Field>
  );
}
