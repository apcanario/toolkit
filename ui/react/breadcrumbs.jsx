// Made by ui/react.mjs from parts/breadcrumbs.html. Do not edit.
import { Breadcrumbs, BreadcrumbsFold, BreadcrumbsHere, BreadcrumbsLink, BreadcrumbsOpen, BreadcrumbsPath, BreadcrumbsStep } from './lib/react/breadcrumbs.js';

export function Example() {
  return (
    <Breadcrumbs aria-label="Breadcrumb">
      <BreadcrumbsPath>
        <BreadcrumbsStep>
          <BreadcrumbsLink href="#tern">Tern</BreadcrumbsLink>
        </BreadcrumbsStep>
        <BreadcrumbsStep>
          <BreadcrumbsOpen popoverTarget="between" aria-label="2 steps between" aria-expanded="false" data-away />
          <BreadcrumbsFold id="between">
            <BreadcrumbsStep>
              <BreadcrumbsLink href="#customers">Customers</BreadcrumbsLink>
            </BreadcrumbsStep>
            <BreadcrumbsStep>
              <BreadcrumbsLink href="#mill">Mill Bakery</BreadcrumbsLink>
            </BreadcrumbsStep>
          </BreadcrumbsFold>
        </BreadcrumbsStep>
        <BreadcrumbsStep>
          <BreadcrumbsLink href="#invoices">Invoices</BreadcrumbsLink>
        </BreadcrumbsStep>
        <BreadcrumbsStep>
          <BreadcrumbsHere aria-current="page">1042</BreadcrumbsHere>
        </BreadcrumbsStep>
      </BreadcrumbsPath>
    </Breadcrumbs>
  );
}
