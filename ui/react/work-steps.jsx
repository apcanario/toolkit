// Made by ui/react.mjs from instruments/work-steps.html. Do not edit.
import { WorkSteps, WorkStepsAnswer, WorkStepsFold, WorkStepsHead, WorkStepsNow, WorkStepsSteps, WorkStepsStop, WorkStepsTold } from './lib/react/work-steps.js';

export function Example() {
  return (
    <WorkSteps role="group" aria-label="Answer of the helper">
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
