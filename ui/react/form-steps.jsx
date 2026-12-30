// Made by ui/react.mjs from parts/form-steps.html. Do not edit.
import { FormSteps, FormStepsAhead, FormStepsBack, FormStepsDone, FormStepsFold, FormStepsFoot, FormStepsGo, FormStepsLast, FormStepsName, FormStepsOnward, FormStepsOpen, FormStepsPage, FormStepsStep, FormStepsSteps, FormStepsTitle, FormStepsWrong } from './lib/react/form-steps.js';
import { Form, FormErrors, FormHeading, FormLine, FormList, FormTo } from './lib/react/form.js';
import { Field, FieldError, FieldInput, FieldLabel } from './lib/react/field.js';

export function Example() {
  return (
    <FormSteps>
      <FormStepsSteps aria-label="Steps of the order">
        <FormStepsOpen popoverTarget="order-steps" aria-expanded="false" data-away data-text={"Step {at} of {of}: {name}"}>Step 2 of 3: Delivery</FormStepsOpen>
        <FormStepsFold id="order-steps">
          <FormStepsStep data-is="done">
            <FormStepsGo value="customer">
              <FormStepsName>Customer</FormStepsName>
              {" "}
              <FormStepsDone>Done</FormStepsDone>
              <FormStepsWrong hidden>To repair</FormStepsWrong>
            </FormStepsGo>
          </FormStepsStep>
          <FormStepsStep data-is="now">
            <FormStepsGo value="delivery" aria-current="step">
              <FormStepsName>Delivery</FormStepsName>
              {" "}
              <FormStepsDone hidden>Done</FormStepsDone>
              <FormStepsWrong hidden>To repair</FormStepsWrong>
            </FormStepsGo>
          </FormStepsStep>
          <FormStepsStep data-is="later">
            <FormStepsGo value="payment" disabled>
              <FormStepsName>Payment</FormStepsName>
              {" "}
              <FormStepsDone hidden>Done</FormStepsDone>
              <FormStepsWrong hidden>To repair</FormStepsWrong>
            </FormStepsGo>
          </FormStepsStep>
        </FormStepsFold>
      </FormStepsSteps>
      <Form aria-label="New order">
        <FormErrors hidden>
          <FormHeading>Not yet: this is missing or wrong</FormHeading>
          <FormList>
            <FormLine hidden>
              <FormTo href="#buyer">Who orders: write the name</FormTo>
            </FormLine>
            <FormLine hidden>
              <FormTo href="#street">Street: write where it goes</FormTo>
            </FormLine>
            <FormLine hidden>
              <FormTo href="#bill-to">Bill goes to: write the whole address, with its @</FormTo>
            </FormLine>
          </FormList>
        </FormErrors>
        <FormStepsPage hidden>
          <FormStepsTitle tabIndex={-1}>Customer</FormStepsTitle>
          <Field>
            <FieldLabel htmlFor="buyer">Who orders</FieldLabel>
            <FieldInput id="buyer" name="buyer" type="text" defaultValue="Mill Bakery" required autoComplete="off" />
            <FieldError hidden>Write the name</FieldError>
          </Field>
        </FormStepsPage>
        <FormStepsPage>
          <FormStepsTitle tabIndex={-1}>Delivery</FormStepsTitle>
          <Field>
            <FieldLabel htmlFor="street">Street</FieldLabel>
            <FieldInput id="street" name="street" type="text" required autoComplete="off" />
            <FieldError hidden>Write where it goes</FieldError>
          </Field>
        </FormStepsPage>
        <FormStepsPage data-later hidden>
          <FormStepsTitle tabIndex={-1}>Payment</FormStepsTitle>
          <Field>
            <FieldLabel htmlFor="bill-to">Bill goes to</FieldLabel>
            <FieldInput id="bill-to" name="bill-to" type="email" required autoComplete="off" />
            <FieldError hidden>Write the whole address, with its @</FieldError>
          </Field>
        </FormStepsPage>
        <FormStepsFoot>
          <FormStepsBack>Back</FormStepsBack>
          <FormStepsAhead data-kind="main">
            <FormStepsOnward>Next</FormStepsOnward>
            <FormStepsLast hidden>Send the order</FormStepsLast>
          </FormStepsAhead>
        </FormStepsFoot>
      </Form>
    </FormSteps>
  );
}
