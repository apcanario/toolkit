// Made by ui/react.mjs from parts/used-space.html. Do not edit.
import { UsedSpace, UsedSpaceBar, UsedSpaceFull, UsedSpaceLabel, UsedSpaceNear, UsedSpaceOffer, UsedSpaceOver, UsedSpaceSaid, UsedSpaceValue } from './lib/react/used-space.js';

export function Example() {
  return (
    <>
      <UsedSpace>
        <UsedSpaceLabel htmlFor="files-space">Files</UsedSpaceLabel>
        <UsedSpaceValue>6.2 of 10 GB</UsedSpaceValue>
        <UsedSpaceBar id="files-space" min={0} max={10} high={9} value="6.2" />
        <UsedSpaceSaid role="status">
          <UsedSpaceNear hidden>Nearly full</UsedSpaceNear>
          <UsedSpaceFull hidden>Full. New files do not come in</UsedSpaceFull>
          <UsedSpaceOver hidden>Over the limit. New files do not come in</UsedSpaceOver>
        </UsedSpaceSaid>
      </UsedSpace>
      <UsedSpace>
        <UsedSpaceLabel htmlFor="mail-space">Mail</UsedSpaceLabel>
        <UsedSpaceValue>9.4 of 10 GB</UsedSpaceValue>
        <UsedSpaceBar id="mail-space" min={0} max={10} high={9} value="9.4" />
        <UsedSpaceSaid role="status">
          <UsedSpaceNear>Nearly full. Soon no mail comes in</UsedSpaceNear>
          <UsedSpaceFull hidden>Full. No mail comes in</UsedSpaceFull>
          <UsedSpaceOver hidden>Over the limit. No mail comes in</UsedSpaceOver>
        </UsedSpaceSaid>
        <UsedSpaceOffer href="#large-mails">Show the largest mails</UsedSpaceOffer>
      </UsedSpace>
      <UsedSpace>
        <UsedSpaceLabel htmlFor="photo-space">Photos</UsedSpaceLabel>
        <UsedSpaceValue>5 of 5 GB</UsedSpaceValue>
        <UsedSpaceBar id="photo-space" min={0} max={5} high={4.5} value="5" />
        <UsedSpaceSaid role="status">
          <UsedSpaceNear hidden>Nearly full</UsedSpaceNear>
          <UsedSpaceFull>Full. New photos do not come in</UsedSpaceFull>
          <UsedSpaceOver hidden>Over the limit. New photos do not come in</UsedSpaceOver>
        </UsedSpaceSaid>
      </UsedSpace>
      <UsedSpace>
        <UsedSpaceLabel htmlFor="old-space">Old orders</UsedSpaceLabel>
        <UsedSpaceValue>Not counted yet</UsedSpaceValue>
        <UsedSpaceBar id="old-space" min={0} max={10} />
      </UsedSpace>
      <UsedSpace data-small>
        <UsedSpaceLabel htmlFor="till-space">Till</UsedSpaceLabel>
        <UsedSpaceValue>1.9 of 2 GB</UsedSpaceValue>
        <UsedSpaceBar id="till-space" min={0} max={2} high={1.8} value="1.9" />
        <UsedSpaceSaid>
          <UsedSpaceNear>Nearly full</UsedSpaceNear>
          <UsedSpaceFull hidden>Full</UsedSpaceFull>
          <UsedSpaceOver hidden>Over the limit</UsedSpaceOver>
        </UsedSpaceSaid>
      </UsedSpace>
    </>
  );
}
