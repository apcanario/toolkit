// Made by ui/react.mjs from parts/floating-button.html. Do not edit.
import { FloatingButton, FloatingButtonWords } from './lib/react/floating-button.js';
import { Button } from './lib/react/button.js';
import { Menu, MenuItem } from './lib/react/menu.js';

export function Example() {
  return (
    <FloatingButton data-shrinks>
      <Button data-kind="main" data-sign="plus" popoverTarget="begin">
        <FloatingButtonWords>New</FloatingButtonWords>
      </Button>
      <Menu id="begin" data-side="over" data-from="end">
        <MenuItem value="order">Order</MenuItem>
        <MenuItem value="invoice">Invoice</MenuItem>
        <MenuItem value="customer">Customer</MenuItem>
      </Menu>
    </FloatingButton>
  );
}
