import { MADE_BY_UNIX } from './made-by-unix.ts';
import type { PackedEntry } from './packed-entry.ts';
import { ZIP_DATE } from './zip-date.ts';
import { ZIP_VERSION } from './zip-version.ts';

/** The central directory header of an entry whose local header is at offset. */
export function getCentralHeader(
    e: PackedEntry,
    offset: number,
): Uint8Array<ArrayBuffer> {
    const h: DataView<ArrayBuffer> = new DataView(new ArrayBuffer(46));

    h.setUint32(0, 0x02014b50, true);
    h.setUint16(4, MADE_BY_UNIX | ZIP_VERSION, true);
    h.setUint16(6, ZIP_VERSION, true);
    h.setUint16(10, e.method, true);
    h.setUint16(14, ZIP_DATE, true);
    h.setUint32(16, e.crc, true);
    h.setUint32(20, e.body.length, true);
    h.setUint32(24, e.size, true);
    h.setUint16(28, e.name.length, true);
    h.setUint32(38, e.attributes, true);
    h.setUint32(42, offset, true);
    return new Uint8Array(h.buffer);
}
