import { MARK } from './mark.ts';

/** What went wrong in the guest, or "" when all `expected` test binaries passed. */
export function getFailure(
    exitCode: number,
    output: string,
    expected: number,
): string {
    const counts = [...output.matchAll(new RegExp(`${MARK} (\\d+)`, 'g'))];
    const last = counts.at(-1)?.[1];

    if (last === undefined)
        return `the guest did not finish the tests (anyvm exit ${exitCode})`;
    else if (Number(last) !== expected)
        return `${last} of ${expected} test binaries passed`;
    else if (exitCode !== 0) return `anyvm exited ${exitCode}`;
    else return '';
}
