// Made by ui/react.mjs from instruments/work-steps.html. Do not edit.
import { WorkSteps, WorkStepsAnswer, WorkStepsFold, WorkStepsHead, WorkStepsNow, WorkStepsSteps, WorkStepsStop, WorkStepsTold } from './lib/react/work-steps.js';

const DATA = { steps: ['reads: map 14', { text: 'reads: map 9', failed: 'it is being repaired' }] };

export function Example() {
  return (
    <WorkSteps role="group" aria-label="Answer of the helper" fill={DATA}>
      <WorkStepsFold hidden>
        <WorkStepsHead />
        <WorkStepsSteps />
      </WorkStepsFold>
      <WorkStepsNow hidden />
      <WorkStepsStop hidden>Stop</WorkStepsStop>
      <WorkStepsTold role="status" />
      <WorkStepsAnswer />
    </WorkSteps>
  );
}
