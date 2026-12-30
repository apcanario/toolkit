// Made by ui/react.mjs from parts/person.html. Do not edit.
import { Person, PersonEntry, PersonFace, PersonGroup, PersonLetters, PersonMore, PersonName, PersonPicture, PersonRest, PersonText } from './lib/react/person.js';

export function Example() {
  return (
    <>
      <Person>
        <PersonFace aria-hidden="true">
          <PersonLetters>P</PersonLetters>
          <PersonPicture
            alt=""
            width="88"
            height="88"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"
          />
        </PersonFace>
        <PersonText>
          <PersonName>Pedro</PersonName>
          <PersonMore>Owner of the shop</PersonMore>
        </PersonText>
      </Person>
      <Person>
        <PersonFace aria-hidden="true">
          <PersonLetters>MB</PersonLetters>
        </PersonFace>
        <PersonText>
          <PersonName>Mill Bakery</PersonName>
          <PersonMore>Customer</PersonMore>
        </PersonText>
      </Person>
      <Person data-nobody>
        <PersonFace aria-hidden="true" />
        <PersonText>
          <PersonName>Nobody yet</PersonName>
          <PersonMore>Who takes this order?</PersonMore>
        </PersonText>
      </Person>
      <PersonGroup role="list" aria-label="On this order">
        <PersonEntry>
          <Person data-alone>
            <PersonFace aria-hidden="true">
              <PersonLetters>P</PersonLetters>
              <PersonPicture
                alt=""
                width="88"
                height="88"
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88'%3E%3Cpath fill='%23d8433f' d='M0 0h88v88H0z'/%3E%3Cpath fill='%23101014' d='M60 30a19 19 0 1 1-38 0a19 19 0 0 1 38 0zM6 88V60h70v28z'/%3E%3C/svg%3E"
              />
            </PersonFace>
            <PersonText>
              <PersonName>Pedro</PersonName>
            </PersonText>
          </Person>
        </PersonEntry>
        <PersonEntry>
          <Person data-alone>
            <PersonFace aria-hidden="true">
              <PersonLetters>NS</PersonLetters>
            </PersonFace>
            <PersonText>
              <PersonName>Night Shift</PersonName>
            </PersonText>
          </Person>
        </PersonEntry>
        <PersonEntry>
          <Person data-alone>
            <PersonFace aria-hidden="true">
              <PersonLetters>FD</PersonLetters>
            </PersonFace>
            <PersonText>
              <PersonName>Front Desk</PersonName>
            </PersonText>
          </Person>
        </PersonEntry>
        <PersonEntry>
          <PersonRest aria-label="+3, show all 6">+3</PersonRest>
        </PersonEntry>
      </PersonGroup>
    </>
  );
}
