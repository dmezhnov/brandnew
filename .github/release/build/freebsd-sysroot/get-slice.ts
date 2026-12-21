import { FREEBSD_SLICE } from './freebsd-slice.ts';

/** The first sector of the MBR's FreeBSD slice. */
export function getSlice(mbr: DataView): number {
    for (let i: number = 0; i < 4; i++) {
        const at: number = 446 + i * 16;

        if (mbr.getUint8(at + 4) === FREEBSD_SLICE)
            return mbr.getUint32(at + 8, true);
    }

    throw new Error('the image has no FreeBSD slice');
}
