// Made by ui/react.mjs from parts/grouped-list.html. Do not edit.
import { GroupedList, GroupedListGroup, GroupedListHeading, GroupedListMore, GroupedListRow, GroupedListRows } from './lib/react/grouped-list.js';

export function Example() {
  return (
    <GroupedList data-show="2">
      <GroupedListGroup data-value="house">
        <GroupedListHeading>House</GroupedListHeading>
        <GroupedListRows>
          <GroupedListRow>
            <button type="button">Fix the tap</button>
          </GroupedListRow>
          <GroupedListRow>
            <button type="button">Paint the door</button>
          </GroupedListRow>
          <GroupedListRow>
            <button type="button">Oil the hinge</button>
          </GroupedListRow>
          <GroupedListRow>
            <button type="button">Clean the lamp</button>
          </GroupedListRow>
        </GroupedListRows>
        <GroupedListMore data-text={"+{n} older"}>+2 older</GroupedListMore>
      </GroupedListGroup>
      <GroupedListGroup data-value="post">
        <GroupedListHeading>Post</GroupedListHeading>
        <GroupedListRows>
          <GroupedListRow>
            <button type="button">Answer the letter</button>
          </GroupedListRow>
        </GroupedListRows>
        <GroupedListMore data-text={"+{n} older"} hidden>+0 older</GroupedListMore>
      </GroupedListGroup>
    </GroupedList>
  );
}
