import type { Elf } from './elf.ts';
import type { Segment } from './segment.ts';

/** The program headers of an ELF file. */
export function getSegments(elf: Elf): Segment[] {
    const { is64, getWord, getHalf } = elf;
    const start = getWord(is64 ? 0x20 : 0x1c);
    const size = getHalf(is64 ? 0x36 : 0x2a);
    const count = getHalf(is64 ? 0x38 : 0x2c);

    return Array.from({ length: count }, (_, i) => {
        const header = start + i * size;

        return {
            type: elf.getInt(header),
            offset: getWord(header + (is64 ? 0x08 : 0x04)),
            address: getWord(header + (is64 ? 0x10 : 0x08)),
            size: getWord(header + (is64 ? 0x20 : 0x10)),
        };
    });
}
