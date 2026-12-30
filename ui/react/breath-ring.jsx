// Made by ui/react.mjs from instruments/breath-ring.html. Do not edit.
import { BreathRing, BreathRingRing, BreathRingText, BreathRingWord } from './lib/react/breath-ring.js';

export function Example() {
  return (
    <BreathRing>
      <BreathRingRing aria-label="Stop" />
      <BreathRingWord aria-live="polite">in</BreathRingWord>
      <BreathRingText>Unwind · 4:32 left</BreathRingText>
    </BreathRing>
  );
}
