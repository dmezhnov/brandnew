import { runTest } from './run-test.ts';

/** Runs every test binary, whatever failed before it; returns those that failed. */
export async function runTests(
    ffx: string[],
    names: string[],
    root: string,
): Promise<string[]> {
    const failed: string[] = [];

    for (const [i, name] of names.entries()) {
        console.log(`== ${name}`);

        const why: string = await runTest(ffx, i, `${root}/results-${i}`);

        if (why) failed.push(`${name} (${why})`);
    }

    return failed;
}
