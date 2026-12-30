// Made by ui/react.mjs from parts/skip-link.html. Do not edit.
import { SkipLink, SkipLinkContent } from './lib/react/skip-link.js';

export function Example() {
  return (
    <>
      <SkipLink href="#orders">To the content</SkipLink>
      <SkipLinkContent id="orders">The content of the page</SkipLinkContent>
    </>
  );
}
