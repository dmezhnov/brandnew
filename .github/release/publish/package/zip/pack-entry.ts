import type { PackedEntry } from './packed-entry.ts';
import type { ZipEntry } from './zip-entry.ts';

/** Compresses an entry and computes what its headers hold; a directory is stored as it is. */
export function packEntry(e: ZipEntry): PackedEntry {
    const isDir: boolean = e.name.endsWith('/');

    return {
        name: new TextEncoder().encode(e.name),
        body: isDir ? e.data : Bun.deflateSync(e.data),
        size: e.data.length,
        crc: Bun.hash.crc32(e.data),
        method: isDir ? 0 : 8,
        attributes: ((e.mode << 16) | (isDir ? 0x10 : 0)) >>> 0,
    };
}
