import type { Elf } from './elf.ts';

/** Checks the ELF header and returns accessors for the word size and byte order it names. */
export function openElf(bytes: Uint8Array): Elf {
    const [m0, m1, m2, m3, elfClass, encoding]: Uint8Array = bytes;

    if (m0 !== 0x7f || m1 !== 0x45 || m2 !== 0x4c || m3 !== 0x46)
        throw new Error('not an ELF file');

    if (elfClass !== 1 && elfClass !== 2)
        throw new Error(`unknown ELF class ${elfClass}`);

    if (encoding !== 1 && encoding !== 2)
        throw new Error(`unknown ELF data encoding ${encoding}`);

    const is64: boolean = elfClass === 2;
    const le: boolean = encoding === 1;
    const v: DataView = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
    );

    return {
        is64,
        getHalf: (o) => v.getUint16(o, le),
        getInt: (o) => v.getUint32(o, le),
        getWord: (o) =>
            is64 ? Number(v.getBigUint64(o, le)) : v.getUint32(o, le),
        setWord: (o, value) =>
            is64
                ? v.setBigUint64(o, BigInt(value), le)
                : v.setUint32(o, value, le),
    };
}
