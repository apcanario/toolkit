// Made by ui/react.mjs from instruments/cited-answer.html. Do not edit.
import { CitedAnswer, CitedAnswerPage, CitedAnswerSource, CitedAnswerText, CitedAnswerTold, CitedAnswerTop } from './lib/react/cited-answer.js';
import { SheetClose, SheetHeading } from './lib/react/sheet.js';

export function Example() {
  return (
    <CitedAnswer aria-label="Answer">
      <CitedAnswerText tabIndex={0} />
      <CitedAnswerSource>
        <CitedAnswerTop>
          <SheetHeading>Source</SheetHeading>
          <SheetClose aria-label="Close" />
        </CitedAnswerTop>
        <CitedAnswerTold role="status" />
        <CitedAnswerPage tabIndex={0} />
      </CitedAnswerSource>
    </CitedAnswer>
  );
}
