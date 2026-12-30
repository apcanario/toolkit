// Made by ui/react.mjs from parts/link.html. Do not edit.
import { Link, LinkGroup, LinkText } from './lib/react/link.js';

export function Example() {
  return (
    <LinkGroup>
      <LinkText>
        {"Rain and a handpan for a long evening, from "}
        <Link href="#slow-water">Slow water</Link>
      </LinkText>
      <Link href="#recordings">All recordings</Link>
      <Link href="#start" data-visited>How to start</Link>
      <Link href="https://www.w3.org/WAI/" rel="external">Help for all at w3.org</Link>
    </LinkGroup>
  );
}
