// Made by ui/react.mjs from instruments/step-grid.html. Do not edit.
import { StepGrid, StepGridName, StepGridRow, StepGridStep } from './lib/react/step-grid.js';

export function Example() {
  return (
    <StepGrid data-beat="2" data-text={"{row}, step {step}"} aria-label="Beat" now={2}>
      <StepGridRow>
        <StepGridName>Kick</StepGridName>
        <StepGridStep aria-pressed="true">1</StepGridStep>
        <StepGridStep aria-pressed="false" />
        <StepGridStep aria-pressed="false">2</StepGridStep>
        <StepGridStep aria-pressed="false" />
        <StepGridStep data-now aria-pressed="true">3</StepGridStep>
        <StepGridStep aria-pressed="false" />
        <StepGridStep aria-pressed="false">4</StepGridStep>
        <StepGridStep aria-pressed="true" />
      </StepGridRow>
      <StepGridRow>
        <StepGridName>Snare</StepGridName>
        <StepGridStep aria-pressed="false">1</StepGridStep>
        <StepGridStep aria-pressed="false" />
        <StepGridStep aria-pressed="true">2</StepGridStep>
        <StepGridStep aria-pressed="false" />
        <StepGridStep data-now aria-pressed="false">3</StepGridStep>
        <StepGridStep aria-pressed="false" />
        <StepGridStep aria-pressed="true">4</StepGridStep>
        <StepGridStep aria-pressed="false" />
      </StepGridRow>
      <StepGridRow>
        <StepGridName>Hats</StepGridName>
        <StepGridStep aria-pressed="true">1</StepGridStep>
        <StepGridStep aria-pressed="true" />
        <StepGridStep aria-pressed="false">2</StepGridStep>
        <StepGridStep aria-pressed="true" />
        <StepGridStep data-now aria-pressed="true">3</StepGridStep>
        <StepGridStep aria-pressed="true" />
        <StepGridStep aria-pressed="false">4</StepGridStep>
        <StepGridStep aria-pressed="true" />
      </StepGridRow>
    </StepGrid>
  );
}
