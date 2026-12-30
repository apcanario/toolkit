// Made by ui/react.mjs from parts/grid.html. Do not edit.
import { Grid } from './lib/react/grid.js';

export function Example() {
  return (
    <Grid data-min="small">
      <div>Rye: 12 loaves</div>
      <div>Wheat: 30 loaves</div>
      <div>Oats: 8 loaves</div>
      <div>Rolls: 140</div>
      <div data-wide="">All of it goes out at 6 in the morning</div>
    </Grid>
  );
}
