import type { Elf } from './elf.ts';
import { getSegments } from './get-segments.ts';
import { PT } from './pt.ts';

/** Where the dynamic section is in the file, or null without one. */
export function findDynamic(elf: Elf): { start: number; end: number } | null {
    const dynamic = getSegments(elf).find((s) => s.type === PT.DYNAMIC);

    return dynamic
        ? { start: dynamic.offset, end: dynamic.offset + dynamic.size }
        : null;
}
