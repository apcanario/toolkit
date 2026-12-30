// Made by ui/react.mjs from parts/two-lists.html. Do not edit.
import { TwoLists, TwoListsAdd, TwoListsCount, TwoListsDown, TwoListsFrom, TwoListsHead, TwoListsItem, TwoListsList, TwoListsLists, TwoListsName, TwoListsNone, TwoListsNothing, TwoListsOrder, TwoListsSaid, TwoListsSearch, TwoListsTake, TwoListsTo, TwoListsUp, TwoListsValue, TwoListsWays, TwoListsWords } from './lib/react/two-lists.js';

export function Example() {
  return (
    <TwoLists role="group" aria-label="Columns of the invoice list">
      <TwoListsLists>
        <TwoListsFrom>
          <TwoListsHead>
            <TwoListsName>Not in the list</TwoListsName>
            <TwoListsCount data-none={"{all} in all"} data-text={"{count} of {all} ticked"}>2 of 5 ticked</TwoListsCount>
          </TwoListsHead>
          <TwoListsSearch aria-label="Find one that is not in the list" placeholder="Find" data-text={"{count} found"} />
          <TwoListsList>
            <TwoListsItem data-value="address">
              <TwoListsWords>Address</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="due" aria-selected="true">
              <TwoListsWords>Due date</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="tax">
              <TwoListsWords>Tax</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="phone">
              <TwoListsWords>Phone</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="order" aria-selected="true">
              <TwoListsWords>Order number</TwoListsWords>
            </TwoListsItem>
          </TwoListsList>
          <TwoListsNone hidden>All of them are in the list</TwoListsNone>
          <TwoListsNothing hidden>Nothing has these letters</TwoListsNothing>
        </TwoListsFrom>
        <TwoListsWays>
          <TwoListsAdd data-part="button" data-sign="plus" data-text={"{count} added"}>Add</TwoListsAdd>
          <TwoListsTake data-part="button" data-sign="minus" data-text={"{count} taken out"}>Take out</TwoListsTake>
          <TwoListsOrder>
            <TwoListsUp data-part="button" data-sign="up" aria-label="Up" data-one={"{name} is number {at} of {all}"} data-text={"{count} went up"} />
            <TwoListsDown
              data-part="button"
              data-sign="down"
              aria-label="Down"
              data-one={"{name} is number {at} of {all}"}
              data-text={"{count} went down"}
            />
          </TwoListsOrder>
        </TwoListsWays>
        <TwoListsTo>
          <TwoListsHead>
            <TwoListsName>In the list</TwoListsName>
            <TwoListsCount data-none={"{all} in all"} data-text={"{count} of {all} ticked"}>4 in all</TwoListsCount>
          </TwoListsHead>
          <TwoListsSearch aria-label="Find one that is in the list" placeholder="Find" data-text={"{count} found"} />
          <TwoListsList>
            <TwoListsItem data-value="number" aria-disabled="true">
              <TwoListsWords>Invoice number</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="customer">
              <TwoListsWords>Customer</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="sum">
              <TwoListsWords>Sum</TwoListsWords>
            </TwoListsItem>
            <TwoListsItem data-value="state">
              <TwoListsWords>State</TwoListsWords>
            </TwoListsItem>
          </TwoListsList>
          <TwoListsNone hidden>Nothing is in the list yet</TwoListsNone>
          <TwoListsNothing hidden>Nothing has these letters</TwoListsNothing>
        </TwoListsTo>
      </TwoListsLists>
      <TwoListsSaid role="status" />
      <TwoListsValue name="columns" />
    </TwoLists>
  );
}
