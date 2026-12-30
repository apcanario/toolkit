// Made by ui/react.mjs from parts/filter-rules.html. Do not edit.
import { FilterRules, FilterRulesAnd, FilterRulesFirst, FilterRulesFoot, FilterRulesGroup, FilterRulesGroups, FilterRulesKind, FilterRulesMore, FilterRulesNew, FilterRulesOr, FilterRulesOther, FilterRulesRemove, FilterRulesRest, FilterRulesRule, FilterRulesSentence, FilterRulesTest, FilterRulesValue, FilterRulesWhat, FilterRulesWhere } from './lib/react/filter-rules.js';

export function Example() {
  return (
    <FilterRules role="group" aria-label="Filter the invoices">
      <FilterRulesSentence role="status" data-text={"Invoices where {rules}"} data-none="All invoices">Invoices where the price is more than 100 and the state is open, or the customer is Mill Bakery</FilterRulesSentence>
      <FilterRulesGroups>
        <FilterRulesGroup>
          <FilterRulesOr hidden>or</FilterRulesOr>
          <FilterRulesRule>
            <FilterRulesWhere>Where</FilterRulesWhere>
            <FilterRulesAnd hidden>and</FilterRulesAnd>
            <FilterRulesWhat aria-label="What" defaultValue="price">
              <option value="price" data-say="the price">Price</option>
              <option value="state" data-say="the state">State</option>
              <option value="customer" data-say="the customer">Customer</option>
            </FilterRulesWhat>
            <FilterRulesRest>
              <FilterRulesTest aria-label="How">
                <option value="more">is more than</option>
                <option value="less">is less than</option>
              </FilterRulesTest>
              <FilterRulesValue type="number" min="0" step="any" aria-label="Price" defaultValue="100" />
            </FilterRulesRest>
            <FilterRulesRemove data-part="button" data-sign="cross" aria-label="Take away" />
          </FilterRulesRule>
          <FilterRulesRule>
            <FilterRulesWhere hidden>Where</FilterRulesWhere>
            <FilterRulesAnd>and</FilterRulesAnd>
            <FilterRulesWhat aria-label="What" defaultValue="state">
              <option value="price" data-say="the price">Price</option>
              <option value="state" data-say="the state">State</option>
              <option value="customer" data-say="the customer">Customer</option>
            </FilterRulesWhat>
            <FilterRulesRest>
              <FilterRulesTest aria-label="How">
                <option value="is">is</option>
                <option value="not">is not</option>
              </FilterRulesTest>
              <FilterRulesValue as="select" aria-label="State">
                <option>open</option>
                <option>paid</option>
                <option>late</option>
              </FilterRulesValue>
            </FilterRulesRest>
            <FilterRulesRemove data-part="button" data-sign="cross" aria-label="Take away" />
          </FilterRulesRule>
          <FilterRulesMore data-part="button">And one more</FilterRulesMore>
        </FilterRulesGroup>
        <FilterRulesGroup>
          <FilterRulesOr>or</FilterRulesOr>
          <FilterRulesRule>
            <FilterRulesWhere>Where</FilterRulesWhere>
            <FilterRulesAnd hidden>and</FilterRulesAnd>
            <FilterRulesWhat aria-label="What" defaultValue="customer">
              <option value="price" data-say="the price">Price</option>
              <option value="state" data-say="the state">State</option>
              <option value="customer" data-say="the customer">Customer</option>
            </FilterRulesWhat>
            <FilterRulesRest>
              <FilterRulesTest aria-label="How">
                <option value="is">is</option>
                <option value="has">has in its name</option>
                <option value="none" data-alone="">has no name</option>
              </FilterRulesTest>
              <FilterRulesValue type="text" aria-label="Customer" defaultValue="Mill Bakery" />
            </FilterRulesRest>
            <FilterRulesRemove data-part="button" data-sign="cross" aria-label="Take away" />
          </FilterRulesRule>
          <FilterRulesMore data-part="button">And one more</FilterRulesMore>
        </FilterRulesGroup>
      </FilterRulesGroups>
      <FilterRulesFoot>
        <FilterRulesOther data-part="button">Or something else</FilterRulesOther>
        <FilterRulesFirst data-part="button" hidden>Add a rule</FilterRulesFirst>
      </FilterRulesFoot>
      <FilterRulesNew>
        <FilterRulesGroup>
          <FilterRulesOr>or</FilterRulesOr>
          <FilterRulesRule>
            <FilterRulesWhere>Where</FilterRulesWhere>
            <FilterRulesAnd hidden>and</FilterRulesAnd>
            <FilterRulesWhat aria-label="What">
              <option value="price" data-say="the price">Price</option>
              <option value="state" data-say="the state">State</option>
              <option value="customer" data-say="the customer">Customer</option>
            </FilterRulesWhat>
            <FilterRulesRest />
            <FilterRulesRemove data-part="button" data-sign="cross" aria-label="Take away" />
          </FilterRulesRule>
          <FilterRulesMore data-part="button">And one more</FilterRulesMore>
        </FilterRulesGroup>
      </FilterRulesNew>
      <FilterRulesKind data-value="price">
        <FilterRulesTest aria-label="How">
          <option value="more">is more than</option>
          <option value="less">is less than</option>
        </FilterRulesTest>
        <FilterRulesValue type="number" min="0" step="any" aria-label="Price" />
      </FilterRulesKind>
      <FilterRulesKind data-value="state">
        <FilterRulesTest aria-label="How">
          <option value="is">is</option>
          <option value="not">is not</option>
        </FilterRulesTest>
        <FilterRulesValue as="select" aria-label="State">
          <option>open</option>
          <option>paid</option>
          <option>late</option>
        </FilterRulesValue>
      </FilterRulesKind>
      <FilterRulesKind data-value="customer">
        <FilterRulesTest aria-label="How">
          <option value="is">is</option>
          <option value="has">has in its name</option>
          <option value="none" data-alone="">has no name</option>
        </FilterRulesTest>
        <FilterRulesValue type="text" aria-label="Customer" />
      </FilterRulesKind>
    </FilterRules>
  );
}
