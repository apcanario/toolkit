// Made by ui/react.mjs from parts/page-head.html. Do not edit.
import { PageHead, PageHeadAbout, PageHeadAction, PageHeadActions, PageHeadFold, PageHeadMain, PageHeadOpen, PageHeadTitle, PageHeadWords } from './lib/react/page-head.js';
import { Breadcrumbs, BreadcrumbsLink, BreadcrumbsPath, BreadcrumbsStep } from './lib/react/breadcrumbs.js';
import { State } from './lib/react/state.js';

export function Example() {
  return (
    <PageHead>
      <Breadcrumbs aria-label="Breadcrumb">
        <BreadcrumbsPath>
          <BreadcrumbsStep>
            <BreadcrumbsLink href="#customers">Customers</BreadcrumbsLink>
          </BreadcrumbsStep>
          <BreadcrumbsStep>
            <BreadcrumbsLink href="#mill">Mill Bakery</BreadcrumbsLink>
          </BreadcrumbsStep>
        </BreadcrumbsPath>
      </Breadcrumbs>
      <PageHeadWords>
        <PageHeadTitle tabIndex={-1}>Invoice 1042</PageHeadTitle>
        <State as="span" data-kind="fault">Late</State>
        <PageHeadAbout>1,240 € for 40 loaves of rye, due on 14 December</PageHeadAbout>
      </PageHeadWords>
      <PageHeadActions>
        <PageHeadMain data-kind="main">Record payment</PageHeadMain>
        <PageHeadFold id="more-acts">
          <PageHeadAction>Edit</PageHeadAction>
          <PageHeadAction>Send again</PageHeadAction>
          <PageHeadAction>Download</PageHeadAction>
        </PageHeadFold>
        <PageHeadOpen popoverTarget="more-acts" aria-expanded="false" data-away>More</PageHeadOpen>
      </PageHeadActions>
    </PageHead>
  );
}
