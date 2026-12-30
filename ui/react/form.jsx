// Made by ui/react.mjs from parts/form.html. Do not edit.
import { Form, FormErrors, FormFields, FormGroup, FormHeading, FormLine, FormList, FormMark, FormName, FormNote, FormSend, FormTo } from './lib/react/form.js';
import { Field, FieldError, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  return (
    <Form aria-label="New customer">
      <FormErrors hidden>
        <FormHeading>Not sent: this is missing or wrong</FormHeading>
        <FormList>
          <FormLine hidden>
            <FormTo href="#firm">Name: write the name of the firm</FormTo>
          </FormLine>
          <FormLine hidden>
            <FormTo href="#mail">Email: write the whole address, with its @</FormTo>
          </FormLine>
        </FormList>
      </FormErrors>
      <FormNote>Fill in each field that does not say “optional”.</FormNote>
      <FormGroup>
        <FormName>Customer</FormName>
        <FormFields data-columns="2">
          <Field>
            <FieldLabel htmlFor="firm">Name</FieldLabel>
            <FieldInput id="firm" name="firm" type="text" required autoComplete="off" />
            <FieldError hidden>Write the name</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="ref">
              {"Number "}
              <FormMark>(optional)</FormMark>
            </FieldLabel>
            <FieldInput id="ref" name="ref" type="text" autoComplete="off" />
          </Field>
        </FormFields>
      </FormGroup>
      <FormGroup>
        <FormName>Invoices</FormName>
        <FormFields>
          <Field>
            <FieldLabel htmlFor="mail">Email</FieldLabel>
            <FieldInput id="mail" name="mail" type="email" required autoComplete="off" />
            <FieldError hidden>Write the whole address, with its @</FieldError>
          </Field>
        </FormFields>
      </FormGroup>
      <FormSend data-kind="main">Save</FormSend>
    </Form>
  );
}
