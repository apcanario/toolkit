// Made by ui/react.mjs from parts/tag-field.html. Do not edit.
import { Multiselect, MultiselectBox, MultiselectError, MultiselectHint, MultiselectLabel, MultiselectList, MultiselectNone, MultiselectOption, MultiselectSaid, MultiselectValue } from './lib/react/multiselect.js';
import { TagField, TagFieldCount, TagFieldInput, TagFieldOpen, TagFieldTags, TagFieldTold } from './lib/react/tag-field.js';
import { Tag, TagRemove, TagWords } from './lib/react/tag.js';

export function Example() {
  return (
    <Multiselect data-text={"{count} picked"}>
      <MultiselectLabel htmlFor="stops">Stops</MultiselectLabel>
      <TagField data-says={"{words} is gone"}>
        <TagFieldTags aria-label="Stops that are picked">
          <Tag data-value="bga" hidden>
            <TagWords>Braga</TagWords>
            <TagRemove aria-label="Remove" />
          </Tag>
          <Tag data-value="evr" hidden>
            <TagWords>Évora</TagWords>
            <TagRemove aria-label="Remove" />
          </Tag>
          <Tag data-value="fao">
            <TagWords>Faro</TagWords>
            <TagRemove aria-label="Remove" />
          </Tag>
          <Tag data-value="opo">
            <TagWords>Porto</TagWords>
            <TagRemove aria-label="Remove" />
          </Tag>
        </TagFieldTags>
        <TagFieldInput id="stops" />
        <TagFieldOpen aria-label="Show the stops" />
        <TagFieldCount>2 picked</TagFieldCount>
        <TagFieldTold />
      </TagField>
      <MultiselectValue name="stops" hidden defaultValue={"fao\nopo"} />
      <MultiselectHint>An arrow key goes to the tags</MultiselectHint>
      <MultiselectError hidden>Choose stops from the list.</MultiselectError>
      <MultiselectBox>
        <MultiselectList>
          <MultiselectOption data-value="bga">Braga</MultiselectOption>
          <MultiselectOption data-value="evr">Évora</MultiselectOption>
          <MultiselectOption data-value="fao">Faro</MultiselectOption>
          <MultiselectOption data-value="opo">Porto</MultiselectOption>
        </MultiselectList>
        <MultiselectSaid>
          <MultiselectNone hidden>No stop has these letters</MultiselectNone>
        </MultiselectSaid>
      </MultiselectBox>
    </Multiselect>
  );
}
