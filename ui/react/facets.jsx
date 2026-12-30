// Made by ui/react.mjs from instruments/facets.html. Do not edit.
import { Facets, FacetsBar, FacetsChips, FacetsClear, FacetsFoot, FacetsGroups, FacetsLeft, FacetsOpener, FacetsResults, FacetsSide, FacetsTold, FacetsTop } from './lib/react/facets.js';
import { Sheet, SheetClose, SheetHeading } from './lib/react/sheet.js';

export function Example() {
  return (
    <Facets aria-label="Find a task">
      <FacetsBar>
        <FacetsOpener>Filter</FacetsOpener>
        <FacetsLeft role="status" />
      </FacetsBar>
      <FacetsChips aria-label="Filters that are on" />
      <FacetsSide />
      <Sheet>
        <FacetsTop>
          <SheetHeading>Filter</SheetHeading>
          <FacetsClear>Clear all</FacetsClear>
        </FacetsTop>
        <FacetsGroups />
        <FacetsFoot>
          <FacetsTold role="status" />
          <SheetClose>Show</SheetClose>
        </FacetsFoot>
      </Sheet>
      <FacetsResults />
    </Facets>
  );
}
