// Made by ui/react.mjs from parts/row.html. Do not edit.
import { Row, RowList, RowMeta, RowName } from './lib/react/row.js';

export function Example() {
  return (
    <RowList>
      <Row>
        <RowName>Stretch</RowName>
        <RowMeta>07:30</RowMeta>
      </Row>
      <Row aria-current="true">
        <RowName>Write</RowName>
        <RowMeta>09:00</RowMeta>
      </Row>
      <Row>
        <RowName>Long run</RowName>
        <RowMeta>18:30</RowMeta>
      </Row>
    </RowList>
  );
}
