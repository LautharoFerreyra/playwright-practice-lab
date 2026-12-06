/** Same shape `setInputFiles()` / `FileChooser.setFiles()` accept for in-memory files. */
export interface FilePayload {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

/**
 * In-memory files for upload tests. Nothing is written to disk or committed to the repo,
 * and sizes are exact, so boundary cases (e.g. "over 1 MB") are trivial to build.
 */

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const GIF_SIGNATURE = Buffer.from('GIF89a', 'ascii');

export const KB = 1024;
export const MB = 1024 * KB;

/** Pads a file signature with zero bytes up to the requested size. */
const withSize = (signature: Buffer, bytes: number): Buffer =>
  Buffer.concat([signature, Buffer.alloc(Math.max(0, bytes - signature.length))]);

export const textFile = (name: string, bytes: number): FilePayload => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.alloc(bytes, 'a'),
});

export const pngFile = (name: string, bytes: number): FilePayload => ({
  name,
  mimeType: 'image/png',
  buffer: withSize(PNG_SIGNATURE, bytes),
});

export const gifFile = (name: string, bytes: number): FilePayload => ({
  name,
  mimeType: 'image/gif',
  buffer: withSize(GIF_SIGNATURE, bytes),
});
