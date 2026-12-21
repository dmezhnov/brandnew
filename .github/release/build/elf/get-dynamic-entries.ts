import { DT } from './dt.ts';
import type { Elf } from './elf.ts';
import { findDynamic } from './find-dynamic.ts';

/** The tags of the dynamic section with their values, in the order of the file. */
export function getDynamicEntries(elf: Elf): [tag: number, value: number][] {
    const dynamic = findDynamic(elf);
    const entries: [number, number][] = [];
    const word = elf.is64 ? 8 : 4;

    if (!dynamic) return entries;

    for (let d = dynamic.start; d + 2 * word <= dynamic.end; d += 2 * word) {
        const tag = elf.getWord(d);

        if (tag === DT.NULL) break;
        entries.push([tag, elf.getWord(d + word)]);
    }

    return entries;
}
