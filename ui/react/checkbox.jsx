// Made by ui/react.mjs from parts/checkbox.html. Do not edit.
import { Checkbox, CheckboxBox, CheckboxItem, CheckboxLabel, CheckboxWords } from './lib/react/checkbox.js';

export function Example() {
  return (
    <Checkbox>
      <CheckboxLabel>Remind me of</CheckboxLabel>
      <CheckboxItem>
        <CheckboxBox data-all />
        <CheckboxWords>All three</CheckboxWords>
      </CheckboxItem>
      <CheckboxItem>
        <CheckboxBox name="remind" value="stretch" defaultChecked />
        <CheckboxWords>Stretch</CheckboxWords>
      </CheckboxItem>
      <CheckboxItem>
        <CheckboxBox name="remind" value="write" />
        <CheckboxWords>Write</CheckboxWords>
      </CheckboxItem>
      <CheckboxItem>
        <CheckboxBox name="remind" value="run" defaultChecked />
        <CheckboxWords>Long run</CheckboxWords>
      </CheckboxItem>
    </Checkbox>
  );
}
