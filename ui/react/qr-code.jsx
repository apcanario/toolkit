// Made by ui/react.mjs from parts/qr-code.html. Do not edit.
import { QrCode, QrCodeAgain, QrCodeCode, QrCodeDots, QrCodeLink, QrCodeLong, QrCodeMore, QrCodeName, QrCodeOld, QrCodePlace, QrCodeRead, QrCodeSaid, QrCodeWaits, QrCodeWords } from './lib/react/qr-code.js';

export function Example() {
  return (
    <QrCode aria-labelledby="menu-code">
      <QrCodePlace hidden>
        <QrCodeCode role="img" aria-label="QR code with the link to the menu">
          <QrCodeDots />
        </QrCodeCode>
        <QrCodeSaid role="status">
          <QrCodeWaits hidden>The code is on its way</QrCodeWaits>
          <QrCodeOld hidden>This code is too old</QrCodeOld>
          <QrCodeRead hidden>A phone has read it. Go on there</QrCodeRead>
          <QrCodeLong hidden>Too long for a code. Use the link</QrCodeLong>
        </QrCodeSaid>
        <QrCodeAgain data-kind="main" hidden>New code</QrCodeAgain>
      </QrCodePlace>
      <QrCodeWords>
        <QrCodeName id="menu-code">The menu on your phone</QrCodeName>
        <QrCodeMore>Point the camera of the phone at the code, or open the link.</QrCodeMore>
        <QrCodeLink href="https://example.org/menu">example.org/menu</QrCodeLink>
      </QrCodeWords>
    </QrCode>
  );
}
