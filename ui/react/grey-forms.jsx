// Made by ui/react.mjs from parts/grey-forms.html. Do not edit.
import { GreyForms, GreyFormsBlock, GreyFormsContent, GreyFormsDone, GreyFormsFailed, GreyFormsForms, GreyFormsLine, GreyFormsLines, GreyFormsSaid, GreyFormsShape, GreyFormsStart } from './lib/react/grey-forms.js';

export function Example() {
  return (
    <GreyForms data-is="work">
      <GreyFormsSaid role="status">
        <GreyFormsStart hidden>The orders are on their way</GreyFormsStart>
        <GreyFormsDone hidden>3 orders are there</GreyFormsDone>
        <GreyFormsFailed hidden>The orders did not come. Load them again</GreyFormsFailed>
      </GreyFormsSaid>
      <GreyFormsForms aria-hidden="true">
        <GreyFormsShape>
          <GreyFormsBlock />
          <GreyFormsLines>
            <GreyFormsLine />
            <GreyFormsLine />
          </GreyFormsLines>
        </GreyFormsShape>
        <GreyFormsShape>
          <GreyFormsBlock />
          <GreyFormsLines>
            <GreyFormsLine />
            <GreyFormsLine />
          </GreyFormsLines>
        </GreyFormsShape>
        <GreyFormsShape>
          <GreyFormsBlock />
          <GreyFormsLines>
            <GreyFormsLine />
            <GreyFormsLine />
          </GreyFormsLines>
        </GreyFormsShape>
      </GreyFormsForms>
      <GreyFormsContent role="list" aria-label="Orders" />
    </GreyForms>
  );
}
