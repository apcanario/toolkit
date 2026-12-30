// Made by ui/react.mjs from instruments/scenes.html. Do not edit.
import { Scenes } from './lib/react/scenes.js';
import { stage } from './engines/stage.js';

export function Example() {
  return (
    <Scenes aria-hidden="true" scenes={{ stage, read: () => ({ level: 0.6 }) }} />
  );
}
