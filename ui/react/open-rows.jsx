// Made by ui/react.mjs from parts/open-rows.html. Do not edit.
import { OpenRows } from './lib/react/open-rows.js';
import { WorkTable, WorkTableFoot } from './lib/react/work-table.js';
import { Table, TableGrid } from './lib/react/table.js';

export function Example() {
  return (
    <OpenRows>
      <WorkTable>
        <Table>
          <TableGrid>
            <caption>Orders of today</caption>
            <thead>
              <tr>
                <td data-tick="">
                  <button type="button" aria-label="What is in all orders" />
                </td>
                <th scope="col">
                  <button type="button">Customer</button>
                </th>
                <th scope="col" aria-sort="ascending">
                  <button type="button">Leaves at</button>
                </th>
                <th scope="col" data-number="">
                  <button type="button">Price</button>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td data-tick="">
                  <button type="button" value="311" aria-expanded="true" aria-label="What is in the order of Harbour café" />
                </td>
                <th scope="row">Harbour café</th>
                <td>06:40</td>
                <td data-number="" data-value="84.00">84.00</td>
              </tr>
              <tr data-more="">
                <td colSpan={4}>
                  <div data-inner="">
                    <div data-body="">
                      <p>40 loaves of rye and 12 of spelt. The door at the yard is open from six.</p>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td data-tick="">
                  <button type="button" value="312" aria-expanded="false" aria-label="What is in the order of Quay kiosk" />
                </td>
                <th scope="row">Quay kiosk</th>
                <td>07:10</td>
                <td data-number="" data-value="31.50">31.50</td>
              </tr>
              <tr data-more="">
                <td colSpan={4}>
                  <div data-inner="">
                    <div data-body="">
                      <p>12 loaves of rye, cut. The kiosk has no key: ring twice.</p>
                    </div>
                  </div>
                </td>
              </tr>
              <tr>
                <td data-tick="">
                  <button type="button" value="313" aria-expanded="false" aria-label="What is in the order of West Clinic" />
                </td>
                <th scope="row">West Clinic</th>
                <td>07:30</td>
                <td data-number="" data-value="58.20">58.20</td>
              </tr>
              <tr data-more="">
                <td colSpan={4}>
                  <div data-inner="">
                    <div data-body="">
                      <p>20 rolls, and no nuts in any of them.</p>
                    </div>
                  </div>
                </td>
              </tr>
            </tbody>
          </TableGrid>
        </Table>
        <WorkTableFoot />
      </WorkTable>
    </OpenRows>
  );
}
