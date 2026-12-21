import { getCentralHeader } from './get-central-header.ts';
import { getLocalHeader } from './get-local-header.ts';
import { getSize } from './get-size.ts';
import { getZipEnd } from './get-zip-end.ts';
import { getZipEntries } from './get-zip-entries.ts';
import { packEntry } from './pack-entry.ts';
import type { PackedEntry } from './packed-entry.ts';
import type { ZipEntry } from './zip-entry.ts';

/**
 * A zip of the directory `dir` under `root` (files only one level deep, as
 * pack lays them out): deflate, Unix permissions in the external attributes.
 */
export async function writeZip(
    out: string,
    root: string,
    dir: string,
): Promise<void> {
    const files: Uint8Array<ArrayBuffer>[] = [];
    const central: Uint8Array<ArrayBuffer>[] = [];
    const entries: ZipEntry[] = await getZipEntries(root, dir);

    for (const e of entries) {
        const packed: PackedEntry = packEntry(e);

        central.push(getCentralHeader(packed, getSize(files)), packed.name);
        files.push(getLocalHeader(packed), packed.name, packed.body);
    }

    const end: Uint8Array<ArrayBuffer> = getZipEnd(
        entries.length,
        getSize(central),
        getSize(files),
    );

    await Bun.write(out, new Blob([...files, ...central, end]));
}
