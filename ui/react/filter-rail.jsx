// Made by ui/react.mjs from instruments/filter-rail.html. Do not edit.
import { FilterRail, FilterRailCount, FilterRailList, FilterRailMarks, FilterRailRail } from './lib/react/filter-rail.js';

const DATA = { sections: [{ id: 'kind', name: 'Kind', items: [{ id: 'trees', name: 'Trees', count: 4 }, { id: 'herbs', name: 'Herbs', count: 9 }] }], set: { kind: ['herbs'] } };

export function Example() {
  return (
    <FilterRail fill={DATA}>
      <FilterRailRail aria-label="Filter">
        <FilterRailMarks />
        <FilterRailCount>All</FilterRailCount>
      </FilterRailRail>
      <FilterRailList aria-label="Filter" />
    </FilterRail>
  );
}
