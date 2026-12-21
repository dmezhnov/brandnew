import type { FakeProgram } from './fake-program.ts';

/** The smallest ELF program with these libraries, symbol versions and OS note. */
export function getFakeProgram(
    is64: boolean,
    le: boolean,
    { libs = [], versions = [], note }: FakeProgram,
): Uint8Array {
    const [header, segment, word]: [number, number, number] = is64
        ? [64, 56, 8]
        : [52, 32, 4];
    const base: number = 0x10000; // address of the start of the file
    const [dynamic, needed, notes, strings]: [number, number, number, number] =
        [0x200, 0x400, 0x600, 0x700];
    const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(0x1000);
    const v: DataView<ArrayBuffer> = new DataView(bytes.buffer);
    let free: number = strings + 1;

    /** Writes a word of the program's size. */
    const setWord: (o: number, x: number) => void = (o: number, x: number) =>
        is64 ? v.setBigUint64(o, BigInt(x), le) : v.setUint32(o, x, le);

    /** Writes a program header. */
    const setSegment: (
        i: number,
        type: number,
        at: number,
        size: number,
    ) => void = (i: number, type: number, at: number, size: number) => {
        const o: number = header + i * segment;

        v.setUint32(o, type, le);
        setWord(o + (is64 ? 0x08 : 0x04), at);
        setWord(o + (is64 ? 0x10 : 0x08), base + at);
        setWord(o + (is64 ? 0x20 : 0x10), size);
    };

    /** Adds a name to the table of strings and returns its place there. */
    const addName: (name: string) => number = (name: string): number => {
        const place: number = free - strings;

        bytes.set(new TextEncoder().encode(name), free);
        free += name.length + 1;
        return place;
    };

    bytes.set([0x7f, 0x45, 0x4c, 0x46, is64 ? 2 : 1, le ? 1 : 2, 1]);
    setWord(is64 ? 0x20 : 0x1c, header);
    v.setUint16(is64 ? 0x36 : 0x2a, segment, le);
    v.setUint16(is64 ? 0x38 : 0x2c, 3, le);
    setSegment(0, 1, 0, bytes.length);
    setSegment(1, 2, dynamic, 0x200);
    setSegment(2, 4, notes, note ? 0x40 : 0);

    const entries: (readonly [number, number])[] = [
        ...libs.map((lib) => [1, addName(lib)] as const),
        [5, base + strings] as const,
        [0x6ffffffe, base + needed] as const,
        [0x6fffffff, versions.length ? 1 : 0] as const,
    ];

    for (const [i, [tag, value]] of entries.entries()) {
        setWord(dynamic + 2 * i * word, tag);
        setWord(dynamic + (2 * i + 1) * word, value);
    }

    v.setUint16(needed + 2, versions.length, le);
    v.setUint32(needed + 8, 16, le);

    for (const [i, version] of versions.entries()) {
        v.setUint32(needed + 16 + i * 16 + 8, addName(version), le);
        v.setUint32(needed + 16 + i * 16 + 12, 16, le);
    }

    if (note) {
        const [name, version]: [name: string, version: number] = note;

        v.setUint32(notes, name.length + 1, le);
        v.setUint32(notes + 4, 4, le);
        v.setUint32(notes + 8, 1, le);
        bytes.set(new TextEncoder().encode(name), notes + 12);
        v.setUint32(
            notes + 12 + Math.ceil((name.length + 1) / 4) * 4,
            version,
            le,
        );
    }

    return bytes;
}
