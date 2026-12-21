import type { Pe } from './pe.ts';

/** Checks the headers of a Windows program, 32-bit or 64-bit, and returns its accessors. */
export function openPe(bytes: Uint8Array): Pe {
    const v: DataView = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
    );
    const getInt: (o: number) => number = (o: number) => v.getUint32(o, true);

    if (v.getUint16(0, true) !== 0x5a4d)
        throw new Error('not a Windows program');

    const pe: number = getInt(0x3c);

    if (getInt(pe) !== 0x4550) throw new Error('no PE header');

    const optional: number = pe + 24;
    const magic: number = v.getUint16(optional, true);

    if (magic !== 0x10b && magic !== 0x20b)
        throw new Error(`unknown PE format ${magic}`);

    const sections: number = optional + v.getUint16(pe + 20, true);
    const count: number = v.getUint16(pe + 6, true);

    return {
        importTable: getInt(optional + (magic === 0x20b ? 120 : 104)),
        getInt,
        getText: (o) =>
            new TextDecoder().decode(bytes.subarray(o, bytes.indexOf(0, o))),
        getOffset: (address) => {
            for (let i: number = 0; i < count; i++) {
                const section: number = sections + i * 40;
                const start: number = getInt(section + 12);
                const size: number = getInt(section + 16);

                if (address >= start && address < start + size)
                    return address - start + getInt(section + 20);
            }

            throw new Error(`address ${address} is in no section`);
        },
    };
}
