// Made by ui/react.mjs from parts/switch-field.html. Do not edit.
import { SwitchField, SwitchFieldError, SwitchFieldHint, SwitchFieldInput, SwitchFieldItem, SwitchFieldWords } from './lib/react/switch-field.js';

export function Example() {
  return (
    <>
      <SwitchField>
        <SwitchFieldItem>
          <SwitchFieldWords>Someone is at home</SwitchFieldWords>
          <SwitchFieldInput role="switch" name="home" required defaultChecked />
        </SwitchFieldItem>
        <SwitchFieldHint>The driver rings one time</SwitchFieldHint>
        <SwitchFieldError hidden>Someone must be there to sign</SwitchFieldError>
      </SwitchField>
      <SwitchField>
        <SwitchFieldItem>
          <SwitchFieldWords>Send me a message on the way</SwitchFieldWords>
          <SwitchFieldInput role="switch" name="message" />
        </SwitchFieldItem>
      </SwitchField>
      <SwitchField>
        <SwitchFieldItem>
          <SwitchFieldWords>Insure it</SwitchFieldWords>
          <SwitchFieldInput role="switch" name="insure" defaultChecked disabled />
        </SwitchFieldItem>
      </SwitchField>
    </>
  );
}
