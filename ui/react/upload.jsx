// Made by ui/react.mjs from parts/upload.html. Do not edit.
import { Upload, UploadAgain, UploadArea, UploadCall, UploadFull, UploadOf, UploadRemove, UploadRow, UploadRows, UploadSize, UploadWhy } from './lib/react/upload.js';
import { Field, FieldError, FieldHint, FieldInput, FieldLabel } from './lib/react/field.js';
import { Progress, ProgressBar, ProgressDone, ProgressFailed, ProgressLabel, ProgressSaid, ProgressStart, ProgressValue } from './lib/react/progress.js';

export function Example() {
  return (
    <Upload
      data-most="5000000"
      data-wrong-type="This is no PDF and no picture"
      data-too-large="Larger than 5 MB"
      data-failed="Did not arrive. Try it again"
    >
      <Field>
        <FieldLabel htmlFor="bills">Bills</FieldLabel>
        <UploadArea>
          <FieldInput id="bills" name="bills" type="file" multiple accept=".pdf,image/*" />
          <UploadCall htmlFor="bills">Choose files, or drop them here</UploadCall>
        </UploadArea>
        <FieldHint>PDF or picture, up to 5 MB. At most 4 files</FieldHint>
        <FieldError hidden>Add at least one bill</FieldError>
      </Field>
      <UploadFull role="status" data-text={"There is room for 4 files. Left out: {count}"} />
      <UploadRows aria-label="Files">
        <UploadRow>
          <Progress data-is="done">
            <ProgressLabel as="span">may.pdf</ProgressLabel>
            <ProgressValue>100%</ProgressValue>
            <ProgressBar max={100} value="100" />
            <ProgressSaid role="status">
              <ProgressStart hidden>
                <UploadOf>may.pdf</UploadOf>
                {" On its way"}
              </ProgressStart>
              <ProgressDone>
                <UploadOf>may.pdf</UploadOf>
                {" Is here"}
              </ProgressDone>
              <ProgressFailed hidden>
                <UploadOf>may.pdf</UploadOf>
                {" "}
                <UploadWhy />
              </ProgressFailed>
            </ProgressSaid>
          </Progress>
          <UploadSize>0.4 MB</UploadSize>
          <UploadAgain aria-label="Try again" hidden />
          <UploadRemove aria-label="Remove" />
        </UploadRow>
        <UploadRow>
          <Progress data-is="work">
            <ProgressLabel as="span">june.pdf</ProgressLabel>
            <ProgressValue>40%</ProgressValue>
            <ProgressBar max={100} value="40" />
            <ProgressSaid role="status">
              <ProgressStart>
                <UploadOf>june.pdf</UploadOf>
                {" On its way"}
              </ProgressStart>
              <ProgressDone hidden>
                <UploadOf>june.pdf</UploadOf>
                {" Is here"}
              </ProgressDone>
              <ProgressFailed hidden>
                <UploadOf>june.pdf</UploadOf>
                {" "}
                <UploadWhy />
              </ProgressFailed>
            </ProgressSaid>
          </Progress>
          <UploadSize>2.4 MB</UploadSize>
          <UploadAgain aria-label="Try again" hidden />
          <UploadRemove aria-label="Remove" />
        </UploadRow>
        <UploadRow>
          <Progress data-is="failed">
            <ProgressLabel as="span">july.png</ProgressLabel>
            <ProgressValue>70%</ProgressValue>
            <ProgressBar max={100} value="70" />
            <ProgressSaid role="status">
              <ProgressStart hidden>
                <UploadOf>july.png</UploadOf>
                {" On its way"}
              </ProgressStart>
              <ProgressDone hidden>
                <UploadOf>july.png</UploadOf>
                {" Is here"}
              </ProgressDone>
              <ProgressFailed>
                <UploadOf>july.png</UploadOf>
                {" "}
                <UploadWhy>Did not arrive. Try it again</UploadWhy>
              </ProgressFailed>
            </ProgressSaid>
          </Progress>
          <UploadSize>1.2 MB</UploadSize>
          <UploadAgain aria-label="Try again" />
          <UploadRemove aria-label="Remove" />
        </UploadRow>
        <UploadRow hidden>
          <Progress>
            <ProgressLabel as="span" />
            <ProgressValue />
            <ProgressBar max={100} value="0" hidden />
            <ProgressSaid role="status">
              <ProgressStart hidden>
                <UploadOf />
                {" On its way"}
              </ProgressStart>
              <ProgressDone hidden>
                <UploadOf />
                {" Is here"}
              </ProgressDone>
              <ProgressFailed hidden>
                <UploadOf />
                {" "}
                <UploadWhy />
              </ProgressFailed>
            </ProgressSaid>
          </Progress>
          <UploadSize />
          <UploadAgain aria-label="Try again" hidden />
          <UploadRemove aria-label="Remove" />
        </UploadRow>
      </UploadRows>
    </Upload>
  );
}
