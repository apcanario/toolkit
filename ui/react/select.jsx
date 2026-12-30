// Made by ui/react.mjs from parts/select.html. Do not edit.
import { useState } from 'react';
import { Select, SelectError, SelectHint, SelectInput, SelectLabel } from './lib/react/select.js';

export function Example() {
  const [value, setValue] = useState('Rain');
  return (
    <Select>
      <SelectLabel htmlFor="sound">Sound</SelectLabel>
      <SelectInput id="sound" required value={value} onChange={e => setValue(e.currentTarget.value)}>
        <option value="">Choose a sound</option>
        <option>Rain</option>
        <option>Wind</option>
        <option>Sea</option>
      </SelectInput>
      <SelectHint>It plays when you write.</SelectHint>
      <SelectError hidden>Choose one of the sounds.</SelectError>
    </Select>
  );
}
