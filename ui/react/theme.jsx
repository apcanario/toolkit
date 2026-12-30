// Made by ui/react.mjs from parts/theme.html. Do not edit.
import { Theme, ThemeMoon, ThemeSun } from './lib/react/theme.js';

export function Example() {
  return (
    <Theme aria-label="Switch theme">
      <ThemeSun aria-hidden="true" />
      <ThemeMoon aria-hidden="true" />
    </Theme>
  );
}
