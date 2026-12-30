// Made by ui/react.mjs from parts/top-bar.html. Do not edit.
import { TopBar, TopBarEnd, TopBarFold, TopBarInput, TopBarLink, TopBarName, TopBarNow, TopBarOpen, TopBarSkip, TopBarTool } from './lib/react/top-bar.js';

export function Example() {
  return (
    <TopBar>
      <TopBarSkip href="#content">To the content</TopBarSkip>
      <TopBarName href="#home">Tern</TopBarName>
      <TopBarOpen popoverTarget="pages" data-away>
        {"Pages: "}
        <TopBarNow>Invoices</TopBarNow>
      </TopBarOpen>
      <TopBarFold id="pages" aria-label="Pages">
        <TopBarLink href="#today">Today</TopBarLink>
        <TopBarLink href="#invoices" aria-current="page">Invoices</TopBarLink>
        <TopBarLink href="#people">People</TopBarLink>
      </TopBarFold>
      <TopBarOpen data-sign="lens" popoverTarget="find" aria-label="Search" data-away />
      <TopBarFold as="form" id="find" role="search" aria-label="All of Tern">
        <TopBarInput name="words" aria-label="Search" />
      </TopBarFold>
      <TopBarEnd>
        <TopBarTool aria-label="Help">?</TopBarTool>
      </TopBarEnd>
    </TopBar>
  );
}
