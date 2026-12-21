import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Target } from '../config/target.ts';
import { checkPinned } from './check-pinned.ts';

/**
 * The packages with the C library of min: required where min is a glibc, so that no such
 * target goes without a test run on it, and rejected elsewhere (no job would use them).
 */
export function getMinLibs(t: Target, min: string): VmRoot[] {
    const libs: VmRoot[] = t.min_libs ?? [];
    const needed: boolean = min.startsWith('glibc ');

    if (needed && !libs.length)
        throw new Error(`${t.triple}: min "${min}" requires min_libs`);

    if (!needed && libs.length)
        throw new Error(`${t.triple}: min_libs set, but min is no glibc`);

    return libs.map((file) => checkPinned(t.triple, 'min_libs', file));
}
