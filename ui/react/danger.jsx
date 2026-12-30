// Made by ui/react.mjs from parts/danger.html. Do not edit.
import { Danger, DangerAct, DangerKeep, DangerText } from './lib/react/danger.js';

export function Example() {
  return (
    <Danger>
      <DangerText>3 recordings go away, and nobody can bring them back.</DangerText>
      <DangerKeep>Keep them</DangerKeep>
      <DangerAct data-kind="danger">Delete 3 recordings</DangerAct>
    </Danger>
  );
}
