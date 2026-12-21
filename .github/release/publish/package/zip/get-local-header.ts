import type { PackedEntry } from './packed-entry.ts';
import { ZIP_DATE } from './zip-date.ts';
import { ZIP_VERSION } from './zip-version.ts';

/** The header that stands before an entry's name and data. */
export function getLocalHeader(e: PackedEntry): Uint8Array<ArrayBuffer> {
    const h: DataView<ArrayBuffer> = new DataView(new ArrayBuffer(30));

    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, ZIP_VERSION, true);
    h.setUint16(8, e.method, true);
    h.setUint16(12, ZIP_DATE, true);
    h.setUint32(14, e.crc, true);
    h.setUint32(18, e.body.length, true);
    h.setUint32(22, e.size, true);
    h.setUint16(26, e.name.length, true);
    return new Uint8Array(h.buffer);
}
