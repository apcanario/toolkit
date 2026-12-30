// Made by ui/react.mjs from parts/checkbox.html. Do not edit.
import { useState } from 'react';
import { Checkbox, CheckboxBox, CheckboxItem, CheckboxLabel, CheckboxWords } from './lib/react/checkbox.js';

export function Example() {
  const [on, setOn] = useState(true);
  return (
    <Checkbox>
      <CheckboxLabel>Remind me of</CheckboxLabel>
      <CheckboxItem>
        <CheckboxBox data-all />
        <CheckboxWords>All three</CheckboxWords>
      </CheckboxItem>
      <CheckboxItem>
        <CheckboxBox name="remind" value="stretch" checked={on} onChange={e => setOn(e.currentTarget.checked)} />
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
