// Made by ui/react.mjs from instruments/cited-answer.html. Do not edit.
import { CitedAnswer, CitedAnswerPage, CitedAnswerSource, CitedAnswerText, CitedAnswerTold, CitedAnswerTop } from './lib/react/cited-answer.js';
import { SheetClose, SheetHeading } from './lib/react/sheet.js';

const DATA = { text: 'The blue room was painted in 1911 [2].', sources: [{ n: 2, id: 's2', name: 'letter of the painter' }], show: (id, page) => page.append(`This is the page of ${id}.`) };

export function Example() {
  return (
    <CitedAnswer aria-label="Answer" fill={DATA}>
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
