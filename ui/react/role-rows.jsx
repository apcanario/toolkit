// Made by ui/react.mjs from instruments/role-rows.html. Do not edit.
import { RoleRows, RoleRowsKey, RoleRowsRows, RoleRowsScroll } from './lib/react/role-rows.js';

const DATA = { scale: [{ name: 'Light' }, { name: 'Easy' }, { name: 'Hard' }], roles: [{ name: 'Lead', does: 'Walks in front.', at: 2 }, { name: 'Top end', does: 'Holds the piano.', at: 1 }] };

export function Example() {
  return (
    <RoleRows aria-label="Who does what" fill={DATA}>
      <RoleRowsScroll>
        <RoleRowsRows />
        <RoleRowsKey />
      </RoleRowsScroll>
    </RoleRows>
  );
}
