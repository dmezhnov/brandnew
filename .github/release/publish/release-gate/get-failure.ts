import type { Result } from './result.ts';

/**
 * What failed for one target, or "" when it built and its tests passed; min is the outcome of
 * its tests on the oldest version, undefined when it has no such run.
 */
export function getFailure(r: Result | undefined, min?: string): string {
    if (!r) return 'no result reported';
    if (r.build !== 'success') return `build ${r.build}`;
    if (r.test !== 'success') return `tests ${r.test}`;

    if (min !== undefined && min !== 'success')
        return `tests on the oldest supported version: ${min}`;

    return '';
}
