// Made by ui/react.mjs from instruments/breath-ring.html. Do not edit.
import { BreathRing, BreathRingRing, BreathRingText, BreathRingWord } from './lib/react/breath-ring.js';

const DATA = () => ({ at: 0.6, key: 'in', word: 'in', text: 'Unwind · 4:32 left' });

export function Example() {
  return (
    <BreathRing follow={DATA}>
      <BreathRingRing aria-label="Stop" />
      <BreathRingWord aria-live="polite">in</BreathRingWord>
      <BreathRingText>Unwind · 4:32 left</BreathRingText>
    </BreathRing>
  );
}
