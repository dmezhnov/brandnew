import { MARK } from './mark.ts';
import { UIDS } from './uids.ts';

/** What went wrong in the guest, or "" when all `binaries` test binaries passed as each of UIDS. */
export function getFailure(
    exitCode: number,
    output: string,
    binaries: number,
): string {
    const expected: number = binaries * UIDS.length;
    const counts: RegExpExecArray[] = [
        ...output.matchAll(new RegExp(`${MARK} (\\d+)`, 'g')),
    ];
    const last: string | undefined = counts.at(-1)?.[1];

    if (last === undefined)
        return `the guest did not finish the tests (anyvm exit ${exitCode})`;
    else if (Number(last) !== expected)
        return `${last} of ${expected} runs of the test binaries passed`;
    else if (exitCode !== 0) return `anyvm exited ${exitCode}`;
    else return '';
}
