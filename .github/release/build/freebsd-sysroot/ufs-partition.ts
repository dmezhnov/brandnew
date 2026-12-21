import { getSlice } from './get-slice.ts';
import { getUfs } from './get-ufs.ts';
import { LABEL_MAGIC } from './label-magic.ts';
import type { Read } from './read.ts';
import { SECTOR } from './sector.ts';

/**
 * Byte offset and length of the first UFS partition: the BSD label of the MBR's
 * FreeBSD slice names it, with offsets that count from the slice.
 */
export async function ufsPartition(read: Read): Promise<[number, number]> {
    const slice: number = getSlice(await read(0, SECTOR));
    const label: DataView = await read((slice + 1) * SECTOR, SECTOR);

    if (label.getUint32(0, true) !== LABEL_MAGIC)
        throw new Error('the FreeBSD slice has no BSD label');

    const [start, length]: [number, number] = getUfs(label);

    return [(slice + start) * SECTOR, length * SECTOR];
}
