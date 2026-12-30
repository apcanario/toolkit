// Made by ui/react.mjs from parts/radio.html. Do not edit.
import { useState } from 'react';
import { Radio, RadioBox, RadioItem, RadioLabel, RadioWords } from './lib/react/radio.js';

export function Example() {
  const [value, setValue] = useState('10');
  return (
    <Radio>
      <RadioLabel>Remind me</RadioLabel>
      <RadioItem>
        <RadioBox name="when" value="0" checked={value === '0'} onChange={() => setValue('0')} />
        <RadioWords>When it starts</RadioWords>
      </RadioItem>
      <RadioItem>
        <RadioBox name="when" value="10" checked={value === '10'} onChange={() => setValue('10')} />
        <RadioWords>10 minutes before</RadioWords>
      </RadioItem>
      <RadioItem>
        <RadioBox name="when" value="60" checked={value === '60'} onChange={() => setValue('60')} />
        <RadioWords>1 hour before</RadioWords>
      </RadioItem>
    </Radio>
  );
}
