// Made by ui/react.mjs from parts/questions.html. Do not edit.
import { Questions, QuestionsAnswer, QuestionsQuestion } from './lib/react/questions.js';
import { DisclosureBody, DisclosureSummary } from './lib/react/disclosure.js';

export function Example() {
  return (
    <Questions>
      <QuestionsQuestion>
        Which month brings the flood?
        <QuestionsAnswer data-part="disclosure">
          <DisclosureSummary>Answer</DisclosureSummary>
          <DisclosureBody>The third.</DisclosureBody>
        </QuestionsAnswer>
      </QuestionsQuestion>
      <QuestionsQuestion>
        What is older, the walls or the name?
        <QuestionsAnswer data-part="disclosure">
          <DisclosureSummary>Answer</DisclosureSummary>
          <DisclosureBody>The walls.</DisclosureBody>
        </QuestionsAnswer>
      </QuestionsQuestion>
    </Questions>
  );
}
