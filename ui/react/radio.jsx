// Made by ui/react.mjs from parts/radio.html. Do not edit.
import { Radio, RadioBox, RadioItem, RadioLabel, RadioWords } from './lib/react/radio.js';

export function Example() {
  return (
    <Radio>
      <RadioLabel>Remind me</RadioLabel>
      <RadioItem>
        <RadioBox name="when" value="0" />
        <RadioWords>When it starts</RadioWords>
      </RadioItem>
      <RadioItem>
        <RadioBox name="when" value="10" defaultChecked />
        <RadioWords>10 minutes before</RadioWords>
      </RadioItem>
      <RadioItem>
        <RadioBox name="when" value="60" />
        <RadioWords>1 hour before</RadioWords>
      </RadioItem>
    </Radio>
  );
}
