// Made by ui/react.mjs from instruments/role-rows.html. Do not edit.
import { RoleRows, RoleRowsKey, RoleRowsRows, RoleRowsScroll } from './lib/react/role-rows.js';

export function Example() {
  return (
    <RoleRows aria-label="Who does what">
      <RoleRowsScroll>
        <RoleRowsRows />
        <RoleRowsKey />
      </RoleRowsScroll>
    </RoleRows>
  );
}
