import { inTempDir } from '../../../../../scripts/common/in-temp-dir.ts';
import { getGuestScript } from '../../common/get-guest-script.ts';
import { writeProgram } from './write-program.ts';

/**
 * Runs the guest script in a local directory, where each
 * named program is a script that prints the number of test threads and exits with the given
 * status. runAs: the body of the stand-in for run_as; the directory "scheme" stands for that of
 * Redox, whose console is not seen in it before something is written.
 */
export async function runGuest(
    programs: Record<string, number>,
    threads?: number,
    runAs = 'shift; exec "$@"',
) {
    return await inTempDir(async (dir) => {
        for (const [name, status] of Object.entries(programs))
            await writeProgram(
                `${dir}/${name}`,
                `echo "threads: $RUST_TEST_THREADS"; exit ${status}`,
            );

        await writeProgram(`${dir}/run_as`, runAs);
        await Bun.$`mkdir ${dir}/scheme`.quiet();

        const script: string = getGuestScript(
            Object.keys(programs),
            dir,
            threads,
        ).replaceAll('/scheme', `${dir}/scheme`);
        const r: Bun.$.ShellOutput = await Bun.$`sh -c ${script}`
            .quiet()
            .nothrow();

        return { code: r.exitCode, out: r.stdout.toString() };
    });
}
