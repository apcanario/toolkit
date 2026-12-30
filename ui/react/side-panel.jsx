// Made by ui/react.mjs from parts/side-panel.html. Do not edit.
import { SidePanel, SidePanelAct, SidePanelBody, SidePanelClose, SidePanelFoot, SidePanelFrame, SidePanelHead, SidePanelHeading, SidePanelPage, SidePanelText } from './lib/react/side-panel.js';
import { Button } from './lib/react/button.js';

export function Example() {
  return (
    <SidePanelFrame>
      <SidePanelPage>
        <Button data-el="opener" id="row-mill" data-opens="about-one">Mill Bakery</Button>
        <Button data-el="opener" id="row-north" data-opens="about-one">North Garage</Button>
        <Button data-el="opener" id="row-lake" data-opens="about-one">Lake School</Button>
      </SidePanelPage>
      <SidePanel id="about-one" data-side="(min-width: 900px)">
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
