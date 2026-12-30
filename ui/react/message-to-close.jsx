// Made by ui/react.mjs from parts/message-to-close.html. Do not edit.
import { MessageToClose, MessageToCloseAction, MessageToCloseAgain, MessageToCloseBody, MessageToCloseGroup, MessageToCloseMessage, MessageToCloseShut, MessageToCloseText, MessageToCloseTitle, MessageToCloseWords } from './lib/react/message-to-close.js';

export function Example() {
  return (
    <MessageToCloseGroup>
      <MessageToClose id="not-saved">
        <MessageToCloseMessage data-kind="fault">
          <MessageToCloseBody>
            <MessageToCloseWords>
              <MessageToCloseTitle>Order 1042 is not saved</MessageToCloseTitle>
              <MessageToCloseText>Your changes are still here.</MessageToCloseText>
              <MessageToCloseAgain hidden>That did not work either. Your changes are still here.</MessageToCloseAgain>
            </MessageToCloseWords>
            <MessageToCloseAction>Try again</MessageToCloseAction>
          </MessageToCloseBody>
          <MessageToCloseShut aria-label="Close" />
        </MessageToCloseMessage>
      </MessageToClose>
      <MessageToClose id="price">
        <MessageToCloseMessage data-kind="warning">
          <MessageToCloseBody>
            <MessageToCloseWords>
              <MessageToCloseTitle>The price of flour has changed</MessageToCloseTitle>
              <MessageToCloseText>This order still has the old one.</MessageToCloseText>
            </MessageToCloseWords>
          </MessageToCloseBody>
          <MessageToCloseShut aria-label="Close" />
        </MessageToCloseMessage>
      </MessageToClose>
      <MessageToClose id="closed">
        <MessageToCloseMessage data-kind="info">
          <MessageToCloseBody>
            <MessageToCloseWords>
              <MessageToCloseTitle>Mill Bakery is closed on Monday</MessageToCloseTitle>
            </MessageToCloseWords>
          </MessageToCloseBody>
          <MessageToCloseShut aria-label="Close" />
        </MessageToCloseMessage>
      </MessageToClose>
      <MessageToClose id="sent">
        <MessageToCloseMessage data-kind="success">
          <MessageToCloseBody>
            <MessageToCloseWords>
              <MessageToCloseTitle>The invoice is on its way</MessageToCloseTitle>
              <MessageToCloseText>A copy is in your mail.</MessageToCloseText>
            </MessageToCloseWords>
          </MessageToCloseBody>
          <MessageToCloseShut aria-label="Close" />
        </MessageToCloseMessage>
      </MessageToClose>
    </MessageToCloseGroup>
  );
}
