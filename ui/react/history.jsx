// Made by ui/react.mjs from parts/history.html. Do not edit.
import { History, HistoryDay, HistoryEvent, HistoryEvents, HistoryFailed, HistoryLine, HistoryMore, HistoryNote, HistorySaid, HistoryStart, HistoryTitle, HistoryWhat, HistoryWhen, HistoryWho } from './lib/react/history.js';

export function Example() {
  return (
    <History aria-labelledby="history-title">
      <HistoryTitle id="history-title">History of invoice 1042</HistoryTitle>
      <HistoryDay>Today, 28 December</HistoryDay>
      <HistoryEvents>
        <HistoryEvent data-kind="work">
          <HistoryWhen dateTime="2026-12-28T14:05">14:05</HistoryWhen>
          <HistoryWhat>
            <HistoryLine>The bank checks the payment</HistoryLine>
          </HistoryWhat>
        </HistoryEvent>
        <HistoryEvent>
          <HistoryWhen dateTime="2026-12-28T09:12">09:12</HistoryWhen>
          <HistoryWhat>
            <HistoryLine>
              <HistoryWho>Mill Bakery</HistoryWho>
              {" paid 240.00"}
            </HistoryLine>
            <HistoryNote>By bank, with the number of the invoice</HistoryNote>
          </HistoryWhat>
        </HistoryEvent>
      </HistoryEvents>
      <HistoryDay>Monday, 21 December</HistoryDay>
      <HistoryEvents>
        <HistoryEvent data-kind="fault">
          <HistoryWhen dateTime="2026-12-21T08:30">08:30</HistoryWhen>
          <HistoryWhat>
            <HistoryLine>
              {"The reminder did not reach "}
              <HistoryWho>Mill Bakery</HistoryWho>
            </HistoryLine>
            <HistoryNote>The address of the office is wrong</HistoryNote>
          </HistoryWhat>
        </HistoryEvent>
        <HistoryEvent>
          <HistoryWhen dateTime="2026-12-21T08:29">08:29</HistoryWhen>
          <HistoryWhat>
            <HistoryLine>
              <HistoryWho>The office</HistoryWho>
              {" sent a reminder"}
            </HistoryLine>
          </HistoryWhat>
        </HistoryEvent>
      </HistoryEvents>
      <HistoryMore>Show earlier</HistoryMore>
      <HistorySaid>
        <HistoryStart hidden>The earlier ones are on their way</HistoryStart>
        <HistoryFailed hidden>The earlier ones did not come. Try it again.</HistoryFailed>
      </HistorySaid>
    </History>
  );
}
