// Made by ui/react.mjs from parts/message-list.html. Do not edit.
import { MessageList, MessageListAgain, MessageListBy, MessageListDay, MessageListFailed, MessageListHead, MessageListList, MessageListLog, MessageListMessage, MessageListMore, MessageListSaid, MessageListSent, MessageListState, MessageListWaits, MessageListWords } from './lib/react/message-list.js';

export function Example() {
  return (
    <MessageList>
      <MessageListLog role="log" aria-live="off" aria-label="Messages with Mill Bakery">
        <MessageListList role="list">
          <MessageListDay>
            <time dateTime="2026-12-23">Yesterday</time>
          </MessageListDay>
          <MessageListMessage data-value="m1">
            <MessageListHead>
              <MessageListBy dir="auto">Mill Bakery</MessageListBy>
              <time dateTime="2026-12-23T16:05">16:05</time>
            </MessageListHead>
            <MessageListWords dir="auto">Can you take twelve rye loaves tomorrow?</MessageListWords>
          </MessageListMessage>
          <MessageListMessage data-mine data-value="m2">
            <MessageListHead>
              <MessageListBy dir="auto">You</MessageListBy>
              <time dateTime="2026-12-23T16:20">16:20</time>
            </MessageListHead>
            <MessageListWords dir="auto">Yes, twelve. Thank you.</MessageListWords>
            <MessageListState>
              <MessageListSent>Sent</MessageListSent>
              <MessageListWaits hidden>Waits to go out</MessageListWaits>
              <MessageListFailed hidden>Not sent</MessageListFailed>
              <MessageListAgain data-part="button" hidden>Send again</MessageListAgain>
            </MessageListState>
          </MessageListMessage>
          <MessageListDay>
            <time dateTime="2026-12-24">Today</time>
          </MessageListDay>
          <MessageListMessage data-mine data-value="m4" data-is="failed">
            <MessageListHead>
              <MessageListBy dir="auto">You</MessageListBy>
              <time dateTime="2026-12-24T08:15">08:15</time>
            </MessageListHead>
            <MessageListWords dir="auto">The back door is locked until ten. Come to the front.</MessageListWords>
            <MessageListState>
              <MessageListSent hidden>Sent</MessageListSent>
              <MessageListWaits hidden>Waits to go out</MessageListWaits>
              <MessageListFailed>Not sent</MessageListFailed>
              <MessageListAgain data-part="button">Send again</MessageListAgain>
            </MessageListState>
          </MessageListMessage>
          <MessageListMessage data-value="m5" data-is="grows">
            <MessageListHead>
              <MessageListBy dir="auto">Mill Bakery</MessageListBy>
              <time dateTime="2026-12-24T08:16">08:16</time>
            </MessageListHead>
            <MessageListWords dir="auto">I will tell the driver to</MessageListWords>
          </MessageListMessage>
        </MessageListList>
      </MessageListLog>
      <MessageListMore data-part="button" hidden>New messages</MessageListMore>
      <MessageListSaid role="status" />
    </MessageList>
  );
}
