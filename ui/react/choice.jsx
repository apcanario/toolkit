// Made by ui/react.mjs from parts/choice.html. Do not edit.
import { Choice, ChoiceItem } from './lib/react/choice.js';

export function Example() {
  return (
    <>
      <Choice aria-label="Level">
        <ChoiceItem value="low">Low</ChoiceItem>
        <ChoiceItem value="mid" aria-checked="true">Mid</ChoiceItem>
        <ChoiceItem value="high">High</ChoiceItem>
      </Choice>
      <Choice data-many aria-label="Sounds">
        <ChoiceItem value="rain" aria-pressed="true">Rain</ChoiceItem>
        <ChoiceItem value="wind">Wind</ChoiceItem>
        <ChoiceItem value="sea" aria-pressed="true">Sea</ChoiceItem>
      </Choice>
    </>
  );
}
