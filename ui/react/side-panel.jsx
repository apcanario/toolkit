// Made by ui/react.mjs from parts/side-panel.html. Do not edit.
import { useState } from 'react';
import { SidePanel, SidePanelAct, SidePanelBody, SidePanelClose, SidePanelFoot, SidePanelFrame, SidePanelHead, SidePanelHeading, SidePanelPage, SidePanelText } from './lib/react/side-panel.js';
import { Button } from './lib/react/button.js';

export function Example() {
  const [open, setOpen] = useState(false);
  return (
    <SidePanelFrame>
      <SidePanelPage>
        <Button type="button" data-el="opener" id="row-mill" data-opens="about-one">Mill Bakery</Button>
        <Button type="button" data-el="opener" id="row-north" data-opens="about-one">North Garage</Button>
        <Button type="button" data-el="opener" id="row-lake" data-opens="about-one">Lake School</Button>
      </SidePanelPage>
      <SidePanel id="about-one" data-side="(min-width: 900px)" shown={open} onPartchange={e => setOpen(e.detail.open)}>
        <SidePanelHead>
          <SidePanelHeading>Mill Bakery</SidePanelHeading>
          <SidePanelClose aria-label="Close" />
        </SidePanelHead>
        <SidePanelBody>
          <SidePanelText>A customer since 2019. 41 invoices, 2 not paid.</SidePanelText>
        </SidePanelBody>
        <SidePanelFoot>
          <SidePanelAct>Write to them</SidePanelAct>
        </SidePanelFoot>
      </SidePanel>
    </SidePanelFrame>
  );
}
