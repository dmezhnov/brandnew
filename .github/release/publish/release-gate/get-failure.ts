import type { Result } from './result.ts';

/** What failed for one target, or "" when it built and its tests passed. */
export function getFailure(r: Result | undefined): string {
    if (!r) return 'no result reported';
    if (r.build !== 'success') return `build ${r.build}`;
    if (r.test !== 'success') return `tests ${r.test}`;
    return '';
}
