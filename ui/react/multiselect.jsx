// Made by ui/react.mjs from parts/multiselect.html. Do not edit.
import { Multiselect, MultiselectActs, MultiselectAll, MultiselectBox, MultiselectClear, MultiselectCount, MultiselectError, MultiselectInput, MultiselectLabel, MultiselectList, MultiselectNames, MultiselectNone, MultiselectOpen, MultiselectOption, MultiselectSaid, MultiselectValue, MultiselectWait } from './lib/react/multiselect.js';

export function Example() {
  return (
    <Multiselect data-text={"{count} picked"}>
      <MultiselectLabel htmlFor="towns">Towns</MultiselectLabel>
      <MultiselectInput id="towns" />
      <MultiselectCount>2 picked</MultiselectCount>
      <MultiselectOpen aria-label="Show the towns" />
      <MultiselectValue name="towns" hidden defaultValue={"fao\nopo"} />
      <MultiselectNames>Faro · Porto</MultiselectNames>
      <MultiselectError hidden>Choose towns from the list.</MultiselectError>
      <MultiselectBox>
        <MultiselectList>
          <MultiselectOption data-value="bga">Braga</MultiselectOption>
          <MultiselectOption data-value="evr" aria-disabled="true">Évora</MultiselectOption>
          <MultiselectOption data-value="fao">Faro</MultiselectOption>
          <MultiselectOption data-value="lis">Lisbon</MultiselectOption>
          <MultiselectOption data-value="opo">Porto</MultiselectOption>
        </MultiselectList>
        <MultiselectSaid>
          <MultiselectWait hidden>Looking for towns…</MultiselectWait>
          <MultiselectNone hidden>No town has these letters</MultiselectNone>
        </MultiselectSaid>
        <MultiselectActs>
          <MultiselectAll>Pick all of these</MultiselectAll>
          <MultiselectClear>Pick none</MultiselectClear>
        </MultiselectActs>
      </MultiselectBox>
    </Multiselect>
  );
}
