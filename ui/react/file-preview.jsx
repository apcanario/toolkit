// Made by ui/react.mjs from parts/file-preview.html. Do not edit.
import { FilePreview, FilePreviewBroken, FilePreviewKind, FilePreviewName, FilePreviewNone, FilePreviewPicture, FilePreviewSize, FilePreviewText, FilePreviewView } from './lib/react/file-preview.js';

export function Example() {
  return (
    <>
      <FilePreview>
        <FilePreviewText>
          <FilePreviewName href="#harbour.jpg">harbour.jpg</FilePreviewName>
          <FilePreviewSize>2.4 MB</FilePreviewSize>
        </FilePreviewText>
        <FilePreviewView>
          <FilePreviewKind aria-hidden="true">JPG</FilePreviewKind>
          <FilePreviewPicture
            alt=""
            width="480"
            height="320"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Cpath fill='%23f2c14e' d='M0 0h480v320H0z'/%3E%3Cpath fill='%23101014' d='M0 230h480v90H0z'/%3E%3Cpath fill='%23d8433f' d='M232 48v150H112z'/%3E%3Cpath fill='%23fff' d='M248 80v118h96z'/%3E%3Cpath fill='%23101014' d='M104 210h272l-40 40H144z'/%3E%3C/svg%3E"
          />
          <FilePreviewNone hidden>No picture</FilePreviewNone>
          <FilePreviewBroken hidden>Cannot be shown</FilePreviewBroken>
        </FilePreviewView>
      </FilePreview>
      <FilePreview>
        <FilePreviewText>
          <FilePreviewName href="#offer.pdf">offer.pdf</FilePreviewName>
          <FilePreviewSize>0.4 MB</FilePreviewSize>
        </FilePreviewText>
        <FilePreviewView>
          <FilePreviewKind aria-hidden="true">PDF</FilePreviewKind>
          <FilePreviewPicture
            alt=""
            width="320"
            height="420"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='420'%3E%3Cpath fill='%23fff' d='M0 0h320v420H0z'/%3E%3Cg fill='%239a9a96'%3E%3Cpath d='M40 150h220v8H40z'/%3E%3Cpath d='M40 174h240v8H40z'/%3E%3Cpath d='M40 198h232v8H40z'/%3E%3Cpath d='M40 222h160v8H40z'/%3E%3Cpath d='M40 262h240v8H40z'/%3E%3Cpath d='M40 286h226v8H40z'/%3E%3Cpath d='M40 310h120v8H40z'/%3E%3C/g%3E%3Cpath fill='%23101014' d='M40 44h150v22H40zM40 78h90v10H40z'/%3E%3Cpath fill='%23d8433f' d='M40 112h240v4H40z'/%3E%3C/svg%3E"
          />
          <FilePreviewNone hidden>No picture</FilePreviewNone>
          <FilePreviewBroken hidden>Cannot be shown</FilePreviewBroken>
        </FilePreviewView>
      </FilePreview>
      <FilePreview>
        <FilePreviewText>
          <FilePreviewName as="span">orders.zip</FilePreviewName>
          <FilePreviewSize>18 MB</FilePreviewSize>
        </FilePreviewText>
        <FilePreviewView>
          <FilePreviewKind aria-hidden="true">ZIP</FilePreviewKind>
          <FilePreviewPicture alt="" />
          <FilePreviewNone hidden>No picture</FilePreviewNone>
          <FilePreviewBroken hidden>Cannot be shown</FilePreviewBroken>
        </FilePreviewView>
      </FilePreview>
      <FilePreview>
        <FilePreviewText>
          <FilePreviewName as="span">scan.tif</FilePreviewName>
          <FilePreviewSize>6.1 MB</FilePreviewSize>
        </FilePreviewText>
        <FilePreviewView>
          <FilePreviewKind aria-hidden="true">TIF</FilePreviewKind>
          <FilePreviewPicture alt="" width="480" height="320" src="data:image/png,none" />
          <FilePreviewNone hidden>No picture</FilePreviewNone>
          <FilePreviewBroken hidden>Cannot be shown</FilePreviewBroken>
        </FilePreviewView>
      </FilePreview>
    </>
  );
}
