// Made by ui/react.mjs from parts/record-facts.html. Do not edit.
import { RecordFacts, RecordFactsAct, RecordFactsFact, RecordFactsFacts, RecordFactsHead, RecordFactsName, RecordFactsTitle, RecordFactsValue } from './lib/react/record-facts.js';

export function Example() {
  return (
    <RecordFacts aria-labelledby="record-title">
      <RecordFactsHead>
        <RecordFactsTitle id="record-title">Invoice 1042</RecordFactsTitle>
        <RecordFactsAct type="button" data-part="button">Change</RecordFactsAct>
      </RecordFactsHead>
      <RecordFactsFacts>
        <RecordFactsFact>
          <RecordFactsName>Customer</RecordFactsName>
          <RecordFactsValue>Mill Bakery</RecordFactsValue>
        </RecordFactsFact>
        <RecordFactsFact>
          <RecordFactsName>Day</RecordFactsName>
          <RecordFactsValue>4 March 2026</RecordFactsValue>
        </RecordFactsFact>
        <RecordFactsFact>
          <RecordFactsName>Price</RecordFactsName>
          <RecordFactsValue>240.00</RecordFactsValue>
        </RecordFactsFact>
        <RecordFactsFact>
          <RecordFactsName>Paid on</RecordFactsName>
          <RecordFactsValue data-none>Not paid yet</RecordFactsValue>
        </RecordFactsFact>
        <RecordFactsFact data-wide>
          <RecordFactsName>For what</RecordFactsName>
          <RecordFactsValue>Oven mitts, four trays and the long shelf for the shop window</RecordFactsValue>
        </RecordFactsFact>
      </RecordFactsFacts>
    </RecordFacts>
  );
}
