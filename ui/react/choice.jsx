// Made by ui/react.mjs from parts/choice.html. Do not edit.
import { useState } from 'react';
import { Choice, ChoiceItem } from './lib/react/choice.js';

export function Example() {
  const [value, setValue] = useState('mid');
  return (
    <>
      <Choice aria-label="Level" onPartchange={e => setValue(e.detail.value)}>
        <ChoiceItem value="low" aria-checked={value === 'low'}>Low</ChoiceItem>
        <ChoiceItem value="mid" aria-checked={value === 'mid'}>Mid</ChoiceItem>
        <ChoiceItem value="high" aria-checked={value === 'high'}>High</ChoiceItem>
      </Choice>
      <Choice data-many aria-label="Sounds">
        <ChoiceItem value="rain" aria-pressed="true">Rain</ChoiceItem>
        <ChoiceItem value="wind">Wind</ChoiceItem>
        <ChoiceItem value="sea" aria-pressed="true">Sea</ChoiceItem>
      </Choice>
    </>
  );
}
