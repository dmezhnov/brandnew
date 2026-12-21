import type { Target } from '../config/target.ts';
import { getTarget } from './get-target.ts';

/** A target linked by zig, set up as its sibling b. */
export const getZig = (triple: string, zig_glibc?: string): Target =>
    getTarget('linux', { triple, zig_sibling: 'b', zig_glibc });
