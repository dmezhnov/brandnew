/**
 * A minimal ELF: header, one PT_DYNAMIC program header, dynamic entries
 * [DT_DEBUG 0, DT_FLAGS_1 flags, DT_NULL].
 */
export function getFakeElf(
    is64: boolean,
    le: boolean,
    flags: number,
): Uint8Array {
    const eh: number = is64 ? 64 : 52;
    const ph: number = is64 ? 56 : 32;
    const entry: number = is64 ? 16 : 8;
    const dyn: number = eh + ph;
    const elf: Uint8Array<ArrayBuffer> = new Uint8Array(dyn + 3 * entry);
    const v: DataView<ArrayBuffer> = new DataView(elf.buffer);

    elf.set([0x7f, 0x45, 0x4c, 0x46, is64 ? 2 : 1, le ? 1 : 2, 1]);

    const word: (o: number, x: number) => void = (o: number, x: number) =>
        is64 ? v.setBigUint64(o, BigInt(x), le) : v.setUint32(o, x, le);

    word(is64 ? 0x20 : 0x1c, eh);
    v.setUint16(is64 ? 0x36 : 0x2a, ph, le);
    v.setUint16(is64 ? 0x38 : 0x2c, 1, le);
    v.setUint32(eh, 2, le); // PT_DYNAMIC
    word(eh + (is64 ? 0x08 : 0x04), dyn);
    word(eh + (is64 ? 0x20 : 0x10), 3 * entry);
    word(dyn, 21); // DT_DEBUG
    word(dyn + entry, 0x6ffffffb);
    word(dyn + entry + entry / 2, flags);
    return elf;
}
