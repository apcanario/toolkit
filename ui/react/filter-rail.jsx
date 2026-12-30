// Made by ui/react.mjs from instruments/filter-rail.html. Do not edit.
import { FilterRail, FilterRailCount, FilterRailList, FilterRailMarks, FilterRailRail } from './lib/react/filter-rail.js';

export function Example() {
  return (
    <FilterRail>
      <FilterRailRail aria-label="Filter">
        <FilterRailMarks />
        <FilterRailCount>All</FilterRailCount>
      </FilterRailRail>
      <FilterRailList aria-label="Filter" />
    </FilterRail>
  );
}
