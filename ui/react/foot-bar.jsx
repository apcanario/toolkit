// Made by ui/react.mjs from parts/foot-bar.html. Do not edit.
import { FootBar, FootBarEntry, FootBarLink, FootBarList, FootBarMark, FootBarWords } from './lib/react/foot-bar.js';
import { Count, CountNumber, CountWords } from './lib/react/count.js';

export function Example() {
  return (
    <FootBar aria-label="Main">
      <FootBarList role="list">
        <FootBarEntry>
          <FootBarLink href="#today" aria-current="page">
            <FootBarMark>
              <svg data-own="" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 5h14v12H3zM3 9h14M7 2.500V5M13 2.500V5" />
              </svg>
            </FootBarMark>
            <FootBarWords>Today</FootBarWords>
          </FootBarLink>
        </FootBarEntry>
        <FootBarEntry>
          <FootBarLink href="#orders">
            <FootBarMark>
              <svg data-own="" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 2.500h10v15H5zM8 7h4M8 10h4" />
              </svg>
              <Count data-count="3" data-one="1 new" data-text={"{count} new"}>
                <CountNumber aria-hidden="true">3</CountNumber>
                <CountWords>3 new</CountWords>
              </Count>
            </FootBarMark>
            <FootBarWords>Orders</FootBarWords>
          </FootBarLink>
        </FootBarEntry>
        <FootBarEntry>
          <FootBarLink href="#stock">
            <FootBarMark>
              <svg data-own="" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 6.500 10 3l7 3.500v7L10 17l-7-3.500zM3 6.500l7 3.500 7-3.500M10 10v7" />
              </svg>
            </FootBarMark>
            <FootBarWords>Stock</FootBarWords>
          </FootBarLink>
        </FootBarEntry>
        <FootBarEntry>
          <FootBarLink href="#shop">
            <FootBarMark>
              <svg data-own="" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 8.500 4.500 3h11L17 8.500zM4.500 8.500V17h11V8.500M8.500 17v-5h3v5" />
              </svg>
            </FootBarMark>
            <FootBarWords>Shop</FootBarWords>
          </FootBarLink>
        </FootBarEntry>
      </FootBarList>
    </FootBar>
  );
}
