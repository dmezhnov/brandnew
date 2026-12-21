import { DT_FLAGS_1 } from './dt-flags-1.ts';
import { DT } from '../elf/dt.ts';
import type { Elf } from '../elf/elf.ts';
import { findDynamic } from '../elf/find-dynamic.ts';

/** The offset of the DT_FLAGS_1 value, or null without one. */
export function findFlags(elf: Elf): number | null {
    const dynamic: { start: number; end: number } | null = findDynamic(elf);

    if (!dynamic) return null;

    const word: number = elf.is64 ? 8 : 4;
    const entry: number = 2 * word;

    for (let d: number = dynamic.start; d + entry <= dynamic.end; d += entry) {
        const tag: number = elf.getWord(d);

        if (tag === DT.NULL) return null;
        if (tag === DT_FLAGS_1) return d + word;
    }

    return null;
}
