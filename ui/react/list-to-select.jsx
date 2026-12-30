// Made by ui/react.mjs from parts/list-to-select.html. Do not edit.
import { ListToSelect, ListToSelectAbout, ListToSelectEnd, ListToSelectItem, ListToSelectName } from './lib/react/list-to-select.js';

export function Example() {
  return (
    <ListToSelect aria-label="Messages">
      <ListToSelectItem data-value="mill" aria-selected="true">
        <ListToSelectName>Mill Bakery</ListToSelectName>
        {" "}
        <ListToSelectEnd>9:40</ListToSelectEnd>
        {" "}
        <ListToSelectAbout>The oven is here</ListToSelectAbout>
      </ListToSelectItem>
      <ListToSelectItem data-value="harbour">
        <ListToSelectName>Harbour School</ListToSelectName>
        {" "}
        <ListToSelectEnd>8:15</ListToSelectEnd>
        {" "}
        <ListToSelectAbout>Twelve chairs, or fourteen?</ListToSelectAbout>
      </ListToSelectItem>
      <ListToSelectItem data-value="garage">
        <ListToSelectName>North Garage</ListToSelectName>
        {" "}
        <ListToSelectEnd>Sunday</ListToSelectEnd>
        {" "}
        <ListToSelectAbout>Paint for the gate</ListToSelectAbout>
      </ListToSelectItem>
      <ListToSelectItem data-value="clinic">
        <ListToSelectName>West Clinic</ListToSelectName>
        {" "}
        <ListToSelectEnd>Friday</ListToSelectEnd>
        {" "}
        <ListToSelectAbout>Lamps for the hall</ListToSelectAbout>
      </ListToSelectItem>
    </ListToSelect>
  );
}
