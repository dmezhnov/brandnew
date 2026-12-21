import type { Elf } from '../elf/elf.ts';
import { findFlags } from './find-flags.ts';
import { openElf } from '../elf/open-elf.ts';

/**
 * Rewrites DT_FLAGS_1 in place in `bytes`; returns the value before and after, or null without one.
 */
export function clearFlags(
    bytes: Uint8Array,
    allowedMask: number,
): { before: number; after: number } | null {
    const elf: Elf = openElf(bytes);
    const at: number | null = findFlags(elf);

    if (at === null) return null;

    const before: number = elf.getWord(at);
    const after: number = (before & allowedMask) >>> 0;

    elf.setWord(at, after);
    return { before, after };
}
