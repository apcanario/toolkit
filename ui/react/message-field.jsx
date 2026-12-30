// Made by ui/react.mjs from parts/message-field.html. Do not edit.
import { useState } from 'react';
import { MessageField, MessageFieldBox, MessageFieldField, MessageFieldHint, MessageFieldLabel, MessageFieldSend } from './lib/react/message-field.js';

export function Example() {
  const [value, setValue] = useState('');
  return (
    <MessageField>
      <MessageFieldLabel htmlFor="message">Message to Mill Bakery</MessageFieldLabel>
      <MessageFieldBox>
        <MessageFieldField id="message" name="message" rows={1} dir="auto" value={value} onInput={e => setValue(e.currentTarget.value)} />
        <MessageFieldSend data-part="button" data-kind="main">Send</MessageFieldSend>
      </MessageFieldBox>
      <MessageFieldHint>Enter sends. Shift and Enter make a new line</MessageFieldHint>
    </MessageField>
  );
}
