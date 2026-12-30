// Made by ui/react.mjs from parts/edit-list.html. Do not edit.
import { EditList, EditListAdd, EditListDown, EditListField, EditListName, EditListNew, EditListRemove, EditListRow, EditListUp } from './lib/react/edit-list.js';

export function Example() {
  return (
    <EditList role="group" aria-label="Habits">
      <EditListRow data-value="a">
        <EditListName aria-label="Habit 1" defaultValue="Stretch" />
        <EditListUp aria-label="Move Stretch up" />
        <EditListDown aria-label="Move Stretch down" />
        <EditListRemove aria-label="Remove Stretch" />
      </EditListRow>
      <EditListRow data-value="b">
        <EditListName aria-label="Habit 2" defaultValue="Write" />
        <EditListUp aria-label="Move Write up" />
        <EditListDown aria-label="Move Write down" />
        <EditListRemove aria-label="Remove Write" />
      </EditListRow>
      <EditListRow data-value="c">
        <EditListName aria-label="Habit 3" defaultValue="Long run" />
        <EditListUp aria-label="Move Long run up" />
        <EditListDown aria-label="Move Long run down" />
        <EditListRemove aria-label="Remove Long run" />
      </EditListRow>
      <EditListNew>
        <EditListField aria-label="Add a habit" />
        <EditListAdd>Add</EditListAdd>
      </EditListNew>
    </EditList>
  );
}
