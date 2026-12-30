// Made by ui/react.mjs from parts/small-question.html. Do not edit.
import { SmallQuestion, SmallQuestionAct, SmallQuestionAsk, SmallQuestionFailed, SmallQuestionFoot, SmallQuestionKeep, SmallQuestionOpener, SmallQuestionSaid, SmallQuestionStart, SmallQuestionText } from './lib/react/small-question.js';

export function Example() {
  return (
    <>
      <SmallQuestionOpener data-part="button" popoverTarget="sure" value="1042" data-name="invoice 1042">Delete</SmallQuestionOpener>
      <SmallQuestion id="sure">
        <SmallQuestionAsk data-text={"Delete {name}?"}>Delete this invoice?</SmallQuestionAsk>
        <SmallQuestionText>Nobody can bring it back.</SmallQuestionText>
        <SmallQuestionSaid role="status">
          <SmallQuestionStart hidden>It is being deleted</SmallQuestionStart>
          <SmallQuestionFailed hidden>It is still there. Try it again</SmallQuestionFailed>
        </SmallQuestionSaid>
        <SmallQuestionFoot>
          <SmallQuestionKeep data-part="button">Keep it</SmallQuestionKeep>
          <SmallQuestionAct data-part="button" data-kind="danger">Delete it</SmallQuestionAct>
        </SmallQuestionFoot>
      </SmallQuestion>
    </>
  );
}
