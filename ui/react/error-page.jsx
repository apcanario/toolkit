// Made by ui/react.mjs from parts/error-page.html. Do not edit.
import { ErrorPage, ErrorPageAction, ErrorPageAgain, ErrorPageNumber, ErrorPageOffer, ErrorPageSaid, ErrorPageSign, ErrorPageText, ErrorPageTitle, ErrorPageTrace, ErrorPageWays } from './lib/react/error-page.js';

export function Example() {
  return (
    <ErrorPage data-kind="fault">
      <ErrorPageSign aria-hidden="true" />
      <ErrorPageTitle tabIndex={-1}>The orders do not open</ErrorPageTitle>
      <ErrorPageSaid role="status">
        <ErrorPageText>The fault is ours. What you wrote is saved.</ErrorPageText>
        <ErrorPageAgain hidden>It still does not open. We know about it. Try again in some minutes.</ErrorPageAgain>
      </ErrorPageSaid>
      <ErrorPageWays>
        <ErrorPageAction data-kind="main">Try again</ErrorPageAction>
        <ErrorPageOffer href="#start">Go to the start</ErrorPageOffer>
      </ErrorPageWays>
      <ErrorPageTrace>
        {"When you write to us, send this number: "}
        <ErrorPageNumber>7F3-19</ErrorPageNumber>
      </ErrorPageTrace>
    </ErrorPage>
  );
}
