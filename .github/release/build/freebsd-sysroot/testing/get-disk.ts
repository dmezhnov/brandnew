import type { Read } from '../read.ts';

/** A disk with a FAT slice, a FreeBSD slice at sector 8 and a BSD label in it. */
export function getDisk(o: {
    slice?: number;
    magic?: number;
    type?: number;
}): Read {
    const d: DataView<ArrayBuffer> = new DataView(new ArrayBuffer(16 * 512));

    d.setUint8(446 + 4, 0x0c);
    d.setUint8(462 + 4, o.slice ?? 0xa5);
    d.setUint32(462 + 8, 8, true);

    const label: number = 9 * 512;

    d.setUint32(label, o.magic ?? 0x82564557, true);
    d.setUint16(label + 138, 8, true);
    // b, after an empty a: 100 sectors, 3 sectors into the slice.
    d.setUint32(label + 164, 100, true);
    d.setUint32(label + 168, 3, true);
    d.setUint8(label + 176, o.type ?? 7);
    return async (offset, length) => new DataView(d.buffer, offset, length);
}
