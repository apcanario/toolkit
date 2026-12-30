// Made by ui/react.mjs from parts/progress.html. Do not edit.
import { Progress, ProgressBar, ProgressDone, ProgressFailed, ProgressLabel, ProgressSaid, ProgressStart, ProgressValue } from './lib/react/progress.js';

export function Example() {
  return (
    <>
      <Progress data-is="work">
        <ProgressLabel htmlFor="files-bar">Files for July</ProgressLabel>
        <ProgressValue>3 of 12</ProgressValue>
        <ProgressBar id="files-bar" max={12} value="3" />
        <ProgressSaid role="status">
          <ProgressStart>Sending 12 files</ProgressStart>
          <ProgressDone hidden>12 files are sent</ProgressDone>
          <ProgressFailed hidden>Stopped after 3 files. The others are still here</ProgressFailed>
        </ProgressSaid>
      </Progress>
      <Progress data-is="work">
        <ProgressLabel htmlFor="year-bar">Report for the year</ProgressLabel>
        <ProgressValue />
        <ProgressBar id="year-bar" />
        <ProgressSaid role="status">
          <ProgressStart>Making the report</ProgressStart>
          <ProgressDone hidden>The report is there</ProgressDone>
          <ProgressFailed hidden>The report was not made. Try it again</ProgressFailed>
        </ProgressSaid>
      </Progress>
    </>
  );
}
