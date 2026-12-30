// Made by ui/react.mjs from parts/table-bar.html. Do not edit.
import { TableBar, TableBarAllOff, TableBarCount, TableBarLower, TableBarTags, TableBarUpper } from './lib/react/table-bar.js';
import { Search, SearchClear, SearchInput } from './lib/react/search.js';
import { Toolbar } from './lib/react/toolbar.js';
import { Button } from './lib/react/button.js';
import { Menu, MenuItem } from './lib/react/menu.js';
import { Tag, TagRemove, TagWords } from './lib/react/tag.js';

export function Example() {
  return (
    <TableBar aria-label="Search and filters of the invoices">
      <TableBarUpper>
        <Search role="search">
          <SearchInput name="q" aria-label="Find an invoice" placeholder="Name or number" defaultValue="mill" enterKeyHint="search" />
          <SearchClear aria-label="Clear the search" />
        </Search>
        <Toolbar aria-label="Tools for the invoices">
          <Button type="button" data-el="tool" value="filter">Filters</Button>
          <Button type="button" data-el="tool" value="columns">Columns</Button>
          <Button type="button" data-el="tool" value="export">Export</Button>
          <Button type="button" data-el="more" popoverTarget="bar-rest" data-away>More</Button>
          <Menu data-el="menu" id="bar-rest">
            <MenuItem value="columns">Columns</MenuItem>
            <MenuItem value="export">Export</MenuItem>
          </Menu>
        </Toolbar>
      </TableBarUpper>
      <TableBarLower>
        <TableBarCount>12 of 500 invoices</TableBarCount>
        <TableBarTags aria-label="Filters that are on">
          <Tag data-value="late">
            <TagWords>Late</TagWords>
            <TagRemove aria-label="Remove" />
          </Tag>
          <Tag data-value="porto">
            <TagWords>Porto</TagWords>
            <TagRemove aria-label="Remove" />
          </Tag>
        </TableBarTags>
        <TableBarAllOff>Take all away</TableBarAllOff>
      </TableBarLower>
    </TableBar>
  );
}
