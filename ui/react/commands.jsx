// Made by ui/react.mjs from parts/commands.html. Do not edit.
import { useState } from 'react';
import { Commands, CommandsClose, CommandsFound, CommandsGroup, CommandsHead, CommandsInput, CommandsKeys, CommandsLabel, CommandsList, CommandsName, CommandsNone, CommandsOpener, CommandsOption, CommandsSaid, CommandsWait, CommandsWhy, CommandsWord } from './lib/react/commands.js';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <CommandsOpener data-opens="commands">
        {"Commands "}
        <CommandsKeys>Ctrl K</CommandsKeys>
      </CommandsOpener>
      <Commands id="commands" data-key="k" shown={open} onPartchange={e => { if (e.detail.open !== undefined) setOpen(e.detail.open); }}>
        <CommandsHead>
          <CommandsLabel htmlFor="command">Find a command or a page</CommandsLabel>
          <CommandsInput id="command" />
          <CommandsClose aria-label="Close" />
        </CommandsHead>
        <CommandsList>
          <CommandsGroup data-recent>
            <CommandsName>Used last</CommandsName>
            <CommandsOption type="button" value="invoice">
              <CommandsWord>New invoice</CommandsWord>
              {" "}
              <CommandsKeys>Ctrl I</CommandsKeys>
            </CommandsOption>
          </CommandsGroup>
          <CommandsGroup>
            <CommandsName>Do</CommandsName>
            <CommandsOption type="button" value="order" data-words="add create">
              <CommandsWord>New order</CommandsWord>
              {" "}
              <CommandsKeys>Ctrl O</CommandsKeys>
            </CommandsOption>
            <CommandsOption type="button" value="invoice" data-words="add create bill">
              <CommandsWord>New invoice</CommandsWord>
              {" "}
              <CommandsKeys>Ctrl I</CommandsKeys>
            </CommandsOption>
            <CommandsOption type="button" value="send" aria-disabled="true">
              <CommandsWord>Send the invoice</CommandsWord>
              {" "}
              <CommandsWhy>No invoice is open</CommandsWhy>
            </CommandsOption>
          </CommandsGroup>
          <CommandsGroup>
            <CommandsName>Go to</CommandsName>
            <CommandsOption as="a" href="#orders">
              <CommandsWord>Orders</CommandsWord>
            </CommandsOption>
            <CommandsOption as="a" href="#customers">
              <CommandsWord>Customers</CommandsWord>
            </CommandsOption>
          </CommandsGroup>
        </CommandsList>
        <CommandsSaid>
          <CommandsWait hidden>Looking for customers</CommandsWait>
          <CommandsNone hidden>Nothing has these words</CommandsNone>
          <CommandsFound data-one={"{count} found"} data-text={"{count} found"} />
        </CommandsSaid>
      </Commands>
    </>
  );
}
