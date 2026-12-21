import type { Target } from '../config/target.ts';
import { getTarget } from './get-target.ts';
import { lib } from './lib.ts';

/** A target linked by zig, set up as its sibling b. */
export const getZig: (triple: string, min: string) => Target = (
    triple: string,
    min: string,
): Target =>
    getTarget('linux', {
        triple,
        zig_sibling: 'b',
        min,
        min_libs: min === 'static' ? [] : [lib],
    });
