import { tee } from '../common/tee.ts';
import { isPassed } from './is-passed.ts';
import { PACKAGE } from './package.ts';
import { REPOSITORY } from './repository.ts';

/** Runs the test binary number i; returns what went wrong, or "" when it passed. */
export async function runTest(
    ffx: string[],
    i: number,
    results: string,
): Promise<string> {
    const { code } = await tee([
        ...ffx,
        'test',
        'run',
        '--output-directory',
        results,
        `fuchsia-pkg://${REPOSITORY}/${PACKAGE}#meta/t${i}.cm`,
    ]);
    const summary = Bun.file(`${results}/run_summary.json`);
    const passed =
        code === 0 &&
        (await summary.exists()) &&
        isPassed(await summary.text());

    return passed ? '' : `ffx exit ${code}`;
}
