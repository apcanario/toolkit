// Made by ui/react.mjs from parts/tag.html. Do not edit.
import { Tag, TagRemove, TagTags, TagWords } from './lib/react/tag.js';

export function Example() {
  return (
    <TagTags aria-label="Filters that are on">
      <Tag>
        <TagWords>12 invoices</TagWords>
      </Tag>
      <Tag data-value="late">
        <TagWords>Late</TagWords>
        <TagRemove aria-label="Remove" />
      </Tag>
      <Tag data-value="porto">
        <TagWords>Porto</TagWords>
        <TagRemove aria-label="Remove" />
      </Tag>
    </TagTags>
  );
}
