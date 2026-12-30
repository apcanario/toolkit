// Made by ui/react.mjs from parts/side-nav.html. Do not edit.
import { SideNav, SideNavBody, SideNavClose, SideNavEntry, SideNavGroup, SideNavHead, SideNavLink, SideNavList, SideNavRail, SideNavSign, SideNavTitle, SideNavWords } from './lib/react/side-nav.js';

export function Example() {
  return (
    <SideNav id="menu" aria-label="Main">
      <SideNavRail aria-expanded="true">
        <SideNavSign aria-hidden="true">
          <svg data-own="" viewBox="0 0 20 20">
            <path d="M3 3.5h14v13H3zM8 3.5v13" />
          </svg>
        </SideNavSign>
        <SideNavWords>Menu</SideNavWords>
      </SideNavRail>
      <SideNavClose>Close</SideNavClose>
      <SideNavList>
        <SideNavEntry>
          <SideNavLink href="#today">
            <SideNavSign aria-hidden="true">
              <svg data-own="" viewBox="0 0 20 20">
                <path d="M3 5h14v12H3zM3 9h14M7 2.5V5M13 2.5V5" />
              </svg>
            </SideNavSign>
            <SideNavWords>Today</SideNavWords>
          </SideNavLink>
        </SideNavEntry>
        <SideNavEntry>
          <SideNavLink href="#invoices" aria-current="page">
            <SideNavSign aria-hidden="true">
              <svg data-own="" viewBox="0 0 20 20">
                <path d="M5 2.5h10v15H5zM8 7h4M8 10h4" />
              </svg>
            </SideNavSign>
            <SideNavWords>Invoices</SideNavWords>
          </SideNavLink>
        </SideNavEntry>
        <SideNavGroup>
          <SideNavHead aria-expanded="false">
            <SideNavSign aria-hidden="true">
              <svg data-own="" viewBox="0 0 20 20">
                <path d="M3 17V9h4v8M8 17V3h4v14M13 17v-6h4v6" />
              </svg>
            </SideNavSign>
            <SideNavWords>Reports</SideNavWords>
          </SideNavHead>
          <SideNavBody id="reports">
            <SideNavTitle>Reports</SideNavTitle>
            <SideNavList>
              <SideNavEntry>
                <SideNavLink href="#month">By month</SideNavLink>
              </SideNavEntry>
              <SideNavEntry>
                <SideNavLink href="#customer">By customer</SideNavLink>
              </SideNavEntry>
            </SideNavList>
          </SideNavBody>
        </SideNavGroup>
      </SideNavList>
    </SideNav>
  );
}
