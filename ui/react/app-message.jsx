// Made by ui/react.mjs from parts/app-message.html. Do not edit.
import { AppMessage, AppMessageAction, AppMessageAgain, AppMessageBody, AppMessageMessage, AppMessageShut, AppMessageText, AppMessageTitle, AppMessageWords } from './lib/react/app-message.js';

export function Example() {
  return (
    <AppMessage id="for-all">
      <AppMessageMessage data-kind="fault" data-when="offline" data-is="on">
        <AppMessageBody>
          <AppMessageWords>
            <AppMessageTitle>No network</AppMessageTitle>
            <AppMessageText>What you write is kept on this computer.</AppMessageText>
            <AppMessageAgain hidden>Still no network. What you write is kept.</AppMessageAgain>
          </AppMessageWords>
          <AppMessageAction type="button">Try again</AppMessageAction>
        </AppMessageBody>
      </AppMessageMessage>
      <AppMessageMessage data-kind="warning" hidden>
        <AppMessageBody>
          <AppMessageWords>
            <AppMessageTitle>Card payments do not work now</AppMessageTitle>
            <AppMessageText>Take cash until it is repaired.</AppMessageText>
          </AppMessageWords>
          <AppMessageAction as="a" href="#cash">What to do</AppMessageAction>
        </AppMessageBody>
      </AppMessageMessage>
      <AppMessageMessage data-kind="info" hidden>
        <AppMessageBody>
          <AppMessageWords>
            <AppMessageTitle>Closed on Friday from 20:00 to 21:00</AppMessageTitle>
            <AppMessageText>We move to a new server.</AppMessageText>
          </AppMessageWords>
        </AppMessageBody>
        <AppMessageShut aria-label="Close" />
      </AppMessageMessage>
      <AppMessageMessage data-kind="success" data-when="back" hidden>
        <AppMessageBody>
          <AppMessageWords>
            <AppMessageTitle>The network is back</AppMessageTitle>
          </AppMessageWords>
        </AppMessageBody>
      </AppMessageMessage>
    </AppMessage>
  );
}
