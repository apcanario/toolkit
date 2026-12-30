// Made by ui/react.mjs from parts/search.html. Do not edit.
import { useState } from 'react';
import { Search, SearchClear, SearchFound, SearchInput, SearchLabel } from './lib/react/search.js';

export function Example() {
  const [value, setValue] = useState('rain');
  return (
    <Search role="search">
      <SearchLabel htmlFor="find">Find a recording</SearchLabel>
      <SearchInput id="find" name="q" enterKeyHint="search" value={value} onInput={e => setValue(e.currentTarget.value)} />
      <SearchClear aria-label="Clear the search" />
      <SearchFound>2 of 14 recordings</SearchFound>
    </Search>
  );
}
