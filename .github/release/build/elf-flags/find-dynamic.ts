import type { Elf } from './elf.ts';
import { PT_DYNAMIC } from './pt-dynamic.ts';

/** Where the dynamic section is in the file, or null without one. */
export function findDynamic(elf: Elf): { start: number; end: number } | null {
    const { is64 } = elf;
    const phoff = elf.getWord(is64 ? 0x20 : 0x1c);
    const phentsize = elf.getHalf(is64 ? 0x36 : 0x2a);
    const phnum = elf.getHalf(is64 ? 0x38 : 0x2c);

    for (let i = 0; i < phnum; i++) {
        const ph = phoff + i * phentsize;

        if (elf.getInt(ph) !== PT_DYNAMIC) continue;

        const start = elf.getWord(ph + (is64 ? 0x08 : 0x04));
        const size = elf.getWord(ph + (is64 ? 0x20 : 0x10));

        return { start, end: start + size };
    }

    return null;
}
