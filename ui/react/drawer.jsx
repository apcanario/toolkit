// Made by ui/react.mjs from parts/drawer.html. Do not edit.
import { Drawer, DrawerBody, DrawerClose, DrawerGroup, DrawerHead, DrawerHeading, DrawerLink, DrawerOpener, DrawerScrim } from './lib/react/drawer.js';

export function Example() {
  return (
    <>
      <DrawerOpener data-part="button" data-drawer="drawer" aria-expanded="false" aria-controls="drawer">Contents</DrawerOpener>
      <DrawerScrim data-scrim="drawer" />
      <Drawer id="drawer" data-accordion aria-labelledby="drawer-name" aria-hidden="true">
        <DrawerHeading id="drawer-name">Contents</DrawerHeading>
        <DrawerClose>Close</DrawerClose>
        <DrawerGroup>
          <DrawerHead aria-expanded="true">The land</DrawerHead>
          <DrawerBody>
            <DrawerLink href="#rivers" aria-current="page">Rivers</DrawerLink>
            <DrawerLink href="#hills">Hills</DrawerLink>
          </DrawerBody>
        </DrawerGroup>
        <DrawerGroup>
          <DrawerHead aria-expanded="false">The city</DrawerHead>
          <DrawerBody>
            <DrawerLink href="#walls">Walls</DrawerLink>
            <DrawerLink href="#roads">Roads</DrawerLink>
          </DrawerBody>
        </DrawerGroup>
      </Drawer>
    </>
  );
}
