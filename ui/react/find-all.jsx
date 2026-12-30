// Made by ui/react.mjs from instruments/find-all.html. Do not edit.
import { FindAll, FindAllCount, FindAllFilters, FindAllGroups, FindAllInput, FindAllList, FindAllMore, FindAllSay, FindAllTrouble } from './lib/react/find-all.js';

export function Example() {
  return (
    <FindAll aria-label="Look through the club">
      <FindAllInput placeholder="What am I looking for?" enterKeyHint="search" />
      <FindAllCount role="status" />
      <FindAllList>
        <FindAllFilters />
        <FindAllSay />
        <FindAllGroups />
        <FindAllMore hidden>30 more</FindAllMore>
        <FindAllTrouble />
      </FindAllList>
    </FindAll>
  );
}
