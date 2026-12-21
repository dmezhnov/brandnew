import { run } from '../../../scripts/common/run.ts';
import { unpackTests } from '../test/common/unpack-tests.ts';
import { getRunnerVar } from './get-runner-var.ts';
import { inheritRun } from './inherit-run.ts';

/**
 * Runs the packed tests of the triple with new and brandnew of the release archive, each
 * test program by `<bun> <script> exec`, as cargoTestThrough does; one that fails does not
 * stop the others. Returns the exit code.
 */
export async function runPackedThrough(
    triple: string,
    script: string,
    tests: string,
    archive: string,
): Promise<number> {
    const dir: string = `${await run(Bun.$`mktemp -d`, 'mktemp')}/tests`;
    const names: string[] = await unpackTests(tests, archive, dir);

    // Where copyBinaries looks for it.
    await run(Bun.$`mkdir ${dir}/examples`, 'mkdir');
    await run(Bun.$`mv ${dir}/run_as ${dir}/examples/run_as`, 'mv');

    const failed: string[] = names.filter(
        (name) =>
            inheritRun([process.execPath, script, 'exec', `${dir}/${name}`], {
                ...(Bun.env as Record<string, string>),
                BRANDNEW_INNER_RUNNER: Bun.env[getRunnerVar(triple)] ?? '',
                BRANDNEW_BIN_DIR: dir,
            }) !== 0,
    );

    console.log(
        `${names.length - failed.length} of ${names.length} test programs passed`,
    );
    for (const name of failed) console.error(`::error::${name} failed`);
    return names.length && !failed.length ? 0 : 1;
}
