// Made by ui/react.mjs from parts/pagination.html. Do not edit.
import { useState } from 'react';
import { Pagination, PaginationGap, PaginationGo, PaginationInput, PaginationLabel, PaginationOutput, PaginationPage, PaginationPages, PaginationRows, PaginationSize, PaginationStep, PaginationTake } from './lib/react/pagination.js';

export function Example() {
  const [at, setAt] = useState(2);
  return (
    <Pagination data-count="400" aria-label="Pages of invoices" data-at={at} onPartchange={e => setAt(e.detail.at)}>
      <PaginationStep data-step="-1" aria-label="Page before" />
      <PaginationStep data-step="1" aria-label="Page after" />
      <PaginationPages data-text={"Page {at}"}>
        <PaginationPage aria-label="Page 1">1</PaginationPage>
        <PaginationGap aria-hidden="true" hidden>…</PaginationGap>
        <PaginationPage aria-label="Page 2" aria-current="page">2</PaginationPage>
        <PaginationPage aria-label="Page 3">3</PaginationPage>
        <PaginationPage aria-label="Page 4">4</PaginationPage>
        <PaginationPage aria-label="Page 5">5</PaginationPage>
        <PaginationPage hidden />
        <PaginationGap aria-hidden="true">…</PaginationGap>
        <PaginationPage aria-label="Page 400">400</PaginationPage>
      </PaginationPages>
      <PaginationGo>
        <PaginationLabel htmlFor="to-page">Go to page</PaginationLabel>
        <PaginationInput id="to-page" inputMode="numeric" min="1" max="400" />
        <PaginationTake>Go</PaginationTake>
      </PaginationGo>
      <PaginationRows>
        {"Rows "}
        <PaginationSize>
          <option>20</option>
          <option>50</option>
          <option>100</option>
        </PaginationSize>
      </PaginationRows>
      <PaginationOutput>21 to 40 of 7,990</PaginationOutput>
    </Pagination>
  );
}
