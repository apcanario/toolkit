// Made by ui/react.mjs from parts/huge-table.html. Do not edit.
import { HugeTable, HugeTablePlace } from './lib/react/huge-table.js';
import { WorkTable, WorkTableFoot } from './lib/react/work-table.js';
import { Table, TableGrid } from './lib/react/table.js';

export function Example() {
  return (
    <HugeTable data-total="5">
      <WorkTable>
        <Table>
          <TableGrid>
            <caption>Orders of 2026</caption>
            <thead>
              <tr>
                <th scope="col" data-names="" data-longest="Harbour School">
                  <button type="button">Customer</button>
                </th>
                <th scope="col" data-number="" data-longest="9,412" aria-sort="descending">
                  <button type="button">Order</button>
                </th>
                <th scope="col" data-longest="24 Dec">Day</th>
                <th scope="col" data-number="" data-longest="1,180.00">
                  <button type="button">Price</button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr data-at="0">
                <th scope="row">Mill Bakery</th>
                <td data-number="">9,412</td>
                <td>24 Dec</td>
                <td data-number="">240.00</td>
              </tr>
              <tr data-at="1">
                <th scope="row">Harbour School</th>
                <td data-number="">9,411</td>
                <td>24 Dec</td>
                <td data-number="">75.50</td>
              </tr>
              <tr data-at="2">
                <th scope="row">North Garage</th>
                <td data-number="">9,410</td>
                <td>23 Dec</td>
                <td data-number="">1,180.00</td>
              </tr>
              <tr data-at="3">
                <th scope="row">Old Mill Press</th>
                <td data-number="">9,409</td>
                <td>23 Dec</td>
                <td data-number="">310.00</td>
              </tr>
              <tr data-at="4">
                <th scope="row">West Clinic</th>
                <td data-number="">9,408</td>
                <td>22 Dec</td>
                <td data-number="">96.20</td>
              </tr>
            </tbody>
          </TableGrid>
        </Table>
        <WorkTableFoot>
          <HugeTablePlace data-text={"{from} to {to} of {total}"}>1 to 5 of 5</HugeTablePlace>
        </WorkTableFoot>
      </WorkTable>
    </HugeTable>
  );
}
