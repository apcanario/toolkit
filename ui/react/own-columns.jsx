// Made by ui/react.mjs from parts/own-columns.html. Do not edit.
import { OwnColumns, OwnColumnsBox, OwnColumnsList, OwnColumnsOpen, OwnColumnsReset, OwnColumnsSaid, OwnColumnsTop } from './lib/react/own-columns.js';
import { WorkTable, WorkTableFoot } from './lib/react/work-table.js';
import { Table, TableGrid } from './lib/react/table.js';
import { PopoverHeading } from './lib/react/popover.js';

export function Example() {
  return (
    <OwnColumns>
      <OwnColumnsTop>
        <OwnColumnsOpen popoverTarget="own-columns-box">Columns</OwnColumnsOpen>
      </OwnColumnsTop>
      <WorkTable>
        <Table>
          <TableGrid>
            <caption>Invoices of this year</caption>
            <thead>
              <tr>
                <th scope="col" data-column="customer" data-stays="">
                  <button type="button">Customer</button>
                  <span data-bar="" aria-hidden="true" />
                </th>
                <th scope="col" data-column="what">
                  For what
                  <span data-bar="" aria-hidden="true" />
                </th>
                <th scope="col" data-column="day" aria-sort="descending">
                  <button type="button">Day</button>
                  <span data-bar="" aria-hidden="true" />
                </th>
                <th scope="col" data-column="price" data-number="">
                  <button type="button">Price</button>
                  <span data-bar="" aria-hidden="true" />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" data-column="customer">Mill Bakery</th>
                <td data-column="what">Trays</td>
                <td data-column="day" data-value="20260304">4 Mar</td>
                <td data-column="price" data-number="" data-value="240.00">240.00</td>
              </tr>
              <tr>
                <th scope="row" data-column="customer">Harbour School</th>
                <td data-column="what">Chairs</td>
                <td data-column="day" data-value="20260228">28 Feb</td>
                <td data-column="price" data-number="" data-value="75.50">75.50</td>
              </tr>
              <tr>
                <th scope="row" data-column="customer">North Garage</th>
                <td data-column="what">Paint</td>
                <td data-column="day" data-value="20260221">21 Feb</td>
                <td data-column="price" data-number="" data-value="118.00">118.00</td>
              </tr>
              <tr>
                <th scope="row" data-column="customer">Old Mill Press</th>
                <td data-column="what">Paper</td>
                <td data-column="day" data-value="20260209">9 Feb</td>
                <td data-column="price" data-number="" data-value="310.00">310.00</td>
              </tr>
            </tbody>
          </TableGrid>
        </Table>
        <WorkTableFoot />
      </WorkTable>
      <OwnColumnsBox id="own-columns-box" data-from="end">
        <PopoverHeading>Columns</PopoverHeading>
        <OwnColumnsList>
          <li data-line="customer">
            <label>
              <input type="checkbox" defaultChecked autoComplete="off" />
              Customer
            </label>
            <button type="button" value="narrower" aria-label="Customer: narrower" />
            <button type="button" value="wider" aria-label="Customer: wider" />
            <button type="button" value="earlier" aria-label="Customer: earlier" />
            <button type="button" value="later" aria-label="Customer: later" />
          </li>
          <li data-line="what">
            <label>
              <input type="checkbox" defaultChecked autoComplete="off" />
              For what
            </label>
            <button type="button" value="narrower" aria-label="For what: narrower" />
            <button type="button" value="wider" aria-label="For what: wider" />
            <button type="button" value="earlier" aria-label="For what: earlier" />
            <button type="button" value="later" aria-label="For what: later" />
          </li>
          <li data-line="day">
            <label>
              <input type="checkbox" defaultChecked autoComplete="off" />
              Day
            </label>
            <button type="button" value="narrower" aria-label="Day: narrower" />
            <button type="button" value="wider" aria-label="Day: wider" />
            <button type="button" value="earlier" aria-label="Day: earlier" />
            <button type="button" value="later" aria-label="Day: later" />
          </li>
          <li data-line="price">
            <label>
              <input type="checkbox" defaultChecked autoComplete="off" />
              Price
            </label>
            <button type="button" value="narrower" aria-label="Price: narrower" />
            <button type="button" value="wider" aria-label="Price: wider" />
            <button type="button" value="earlier" aria-label="Price: earlier" />
            <button type="button" value="later" aria-label="Price: later" />
          </li>
        </OwnColumnsList>
        <OwnColumnsSaid role="status" data-moved={"{name} is column {at} of {of}"} data-sized={"{name} is {wide} px wide"} />
        <OwnColumnsReset>As it was</OwnColumnsReset>
      </OwnColumnsBox>
    </OwnColumns>
  );
}
