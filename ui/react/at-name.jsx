// Made by ui/react.mjs from parts/at-name.html. Do not edit.
import { useState } from 'react';
import { Field, FieldError, FieldHint, FieldLabel } from './lib/react/field.js';
import { AtName, AtNameBox, AtNameInput, AtNameList, AtNameMore, AtNameName, AtNameNone, AtNameOption, AtNameSaid, AtNameTold, AtNameValue, AtNameWait } from './lib/react/at-name.js';

export function Example() {
  const [value, setValue] = useState('The oven is ready at six. @Night Shift ');
  return (
    <Field>
      <FieldLabel htmlFor="note">Note for the team</FieldLabel>
      <AtName>
        <AtNameInput id="note" name="note" rows={3} value={value} onInput={e => setValue(e.currentTarget.value)} />
        <AtNameValue name="named" hidden />
        <AtNameBox id="named">
          <AtNameList data-sign="@" aria-label="People">
            <AtNameOption data-value="front">
              <AtNameName>Front Desk</AtNameName>
              {" "}
              <AtNameMore>Team</AtNameMore>
            </AtNameOption>
            <AtNameOption data-value="mill">
              <AtNameName>Mill Bakery</AtNameName>
              {" "}
              <AtNameMore>Customer</AtNameMore>
            </AtNameOption>
            <AtNameOption data-value="night">
              <AtNameName>Night Shift</AtNameName>
              {" "}
              <AtNameMore>Team</AtNameMore>
            </AtNameOption>
            <AtNameOption data-value="pedro">
              <AtNameName>Pedro</AtNameName>
              {" "}
              <AtNameMore>Owner</AtNameMore>
            </AtNameOption>
          </AtNameList>
          <AtNameList data-sign="#" aria-label="Orders" hidden>
            <AtNameOption data-value="order-1042">
              <AtNameName>1042</AtNameName>
              {" "}
              <AtNameMore>Rye bread, 40</AtNameMore>
            </AtNameOption>
            <AtNameOption data-value="order-1043">
              <AtNameName>1043</AtNameName>
              {" "}
              <AtNameMore>Spelt rolls, 120</AtNameMore>
            </AtNameOption>
          </AtNameList>
          <AtNameSaid>
            <AtNameWait hidden>Looking for names…</AtNameWait>
            <AtNameNone hidden>Nobody has these letters</AtNameNone>
          </AtNameSaid>
        </AtNameBox>
        <AtNameTold data-one="1 name. Enter takes it" data-text={"{count} names. Arrows go through them, Enter takes one"} />
      </AtName>
      <FieldHint>Write @ for a person, # for an order</FieldHint>
      <FieldError hidden>Write a few words</FieldError>
    </Field>
  );
}
