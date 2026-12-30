// Made by ui/react.mjs from parts/tooltip.html. Do not edit.
import { Tooltip, TooltipOpener } from './lib/react/tooltip.js';

export function Example() {
  return (
    <>
      <TooltipOpener data-part="button" data-kind="quiet" aria-labelledby="put-away">
        <svg data-own="" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M1.500 1.500h13v3h-13zM2.500 4.500v10h11v-10M6 7.500h4" />
        </svg>
      </TooltipOpener>
      <TooltipOpener data-part="button" aria-describedby="when">Publish</TooltipOpener>
      <Tooltip id="put-away">Put away</Tooltip>
      <Tooltip id="when">It goes out at six in the evening</Tooltip>
    </>
  );
}
