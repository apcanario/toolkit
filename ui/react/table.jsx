// Made by ui/react.mjs from parts/table.html. Do not edit.
import { Table, TableGrid } from './lib/react/table.js';

export function Example() {
  return (
    <Table>
      <TableGrid>
        <caption>This week</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort="ascending">
              <button type="button">Thing</button>
            </th>
            <th scope="col">
              <button type="button">Day</button>
            </th>
            <th scope="col" data-number="">
              <button type="button">Minutes</button>
            </th>
            <th scope="col" data-number="">
              <button type="button">Times</button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Long run</th>
            <td data-value="6">Saturday</td>
            <td data-number="">95</td>
            <td data-number="">1</td>
          </tr>
          <tr>
            <th scope="row">Read</th>
            <td data-value="7">Sunday</td>
            <td data-number="">40</td>
            <td data-number="">2</td>
          </tr>
          <tr>
            <th scope="row">Stretch</th>
            <td data-value="1">Monday</td>
            <td data-number="">15</td>
            <td data-number="">5</td>
          </tr>
          <tr>
            <th scope="row">Swim</th>
            <td data-value="3">Wednesday</td>
            <td data-number="">50</td>
            <td data-number="">1</td>
          </tr>
          <tr>
            <th scope="row">Write</th>
            <td data-value="2">Tuesday</td>
            <td data-number="">120</td>
            <td data-number="">4</td>
          </tr>
        </tbody>
      </TableGrid>
    </Table>
  );
}
