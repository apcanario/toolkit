// Made by ui/react.mjs from parts/product-menu.html. Do not edit.
import { ProductMenu, ProductMenuAbout, ProductMenuBox, ProductMenuEntry, ProductMenuLink, ProductMenuList, ProductMenuMore, ProductMenuName, ProductMenuOpener, ProductMenuRest } from './lib/react/product-menu.js';

export function Example() {
  return (
    <ProductMenu>
      <ProductMenuOpener aria-label="Products" />
      <ProductMenuBox>
        <ProductMenuList>
          <ProductMenuEntry>
            <ProductMenuLink href="#tern" aria-current="true">
              <ProductMenuName>Tern</ProductMenuName>
              {" "}
              <ProductMenuAbout>Invoices and payments</ProductMenuAbout>
            </ProductMenuLink>
          </ProductMenuEntry>
          <ProductMenuEntry>
            <ProductMenuLink href="#kite">
              <ProductMenuName>Kite</ProductMenuName>
              {" "}
              <ProductMenuAbout>Orders of the shop</ProductMenuAbout>
            </ProductMenuLink>
          </ProductMenuEntry>
          <ProductMenuEntry>
            <ProductMenuLink href="#heron">
              <ProductMenuName>Heron</ProductMenuName>
              {" "}
              <ProductMenuAbout>Goods in the store</ProductMenuAbout>
            </ProductMenuLink>
          </ProductMenuEntry>
          <ProductMenuEntry>
            <ProductMenuLink href="#wren">
              <ProductMenuName>Wren</ProductMenuName>
              {" "}
              <ProductMenuAbout>Pay and holidays</ProductMenuAbout>
            </ProductMenuLink>
          </ProductMenuEntry>
        </ProductMenuList>
        <ProductMenuMore>All 6 products</ProductMenuMore>
        <ProductMenuRest hidden>
          <ProductMenuEntry>
            <ProductMenuLink href="#plover">
              <ProductMenuName>Plover</ProductMenuName>
              {" "}
              <ProductMenuAbout>Letters to customers</ProductMenuAbout>
            </ProductMenuLink>
          </ProductMenuEntry>
          <ProductMenuEntry>
            <ProductMenuLink href="#swift">
              <ProductMenuName>Swift</ProductMenuName>
              {" "}
              <ProductMenuAbout>Trips and receipts</ProductMenuAbout>
            </ProductMenuLink>
          </ProductMenuEntry>
        </ProductMenuRest>
      </ProductMenuBox>
    </ProductMenu>
  );
}
