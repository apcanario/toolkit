// File out: a file that the app made leaves the app. Shared with the share sheet of the phone, or saved as a download.

/**
 * Can the phone share these files? Ask it before you show a share button.
 * @param {File[]} files the files themselves, or one of the same kind: the browser looks at their type
 * @returns {boolean} true when share() can open the share sheet with them
 */
export function canShare(files) {
  try {
    const nav = globalThis.navigator;
    return typeof nav?.canShare === 'function' && typeof nav.share === 'function' && nav.canShare({ files }) === true;
  } catch { return false; }
}

/**
 * Opens the share sheet of the phone with the files. Call it in a tap: a browser refuses it elsewhere.
 * @param {File[]} files
 * @param {{ title?: string, text?: string }} [about] what the share sheet may show beside the files
 * @returns {Promise<boolean>} true when the person shared; false when they left the sheet, the browser refused, or there is no share
 */
export async function share(files, about) {
  try {
    await globalThis.navigator.share({ ...about, files });
    return true;
  } catch { return false; }
}

/**
 * Saves one file as a download, with the name of the file. Call it in a tap.
 * @param {File} file
 * @param {number} [keep] milliseconds until the address of the file is given back: a slow phone needs it for that long to copy the file
 * @returns {boolean} true when the download was started; false where there is no page to start it from
 */
export function save(file, keep = 60000) {
  const doc = globalThis.document, urls = globalThis.URL;
  if (!doc?.createElement || !doc.body || typeof urls?.createObjectURL !== 'function') return false;
  const url = urls.createObjectURL(file), a = doc.createElement('a');
  a.href = url;
  a.download = file.name;
  doc.body.appendChild(a); // some browsers start no download from a link that is not in the page
  a.click();
  a.remove();
  setTimeout(() => urls.revokeObjectURL(url), keep);
  return true;
}
