// Made by ui/react.mjs from parts/search.html. Do not edit.
import { Search, SearchClear, SearchFound, SearchInput, SearchLabel } from './lib/react/search.js';

export function Example() {
  return (
    <Search role="search">
      <SearchLabel htmlFor="find">Find a recording</SearchLabel>
      <SearchInput id="find" name="q" defaultValue="rain" enterKeyHint="search" />
      <SearchClear aria-label="Clear the search" />
      <SearchFound>2 of 14 recordings</SearchFound>
    </Search>
  );
}
