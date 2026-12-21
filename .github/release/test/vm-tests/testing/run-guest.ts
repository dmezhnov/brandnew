import { inTempDir } from '../../../../../scripts/common/in-temp-dir.ts';
import { getGuestScript } from '../../common/get-guest-script.ts';
import { writeProgram } from './write-program.ts';

/**
 * Runs the guest script in a local directory, where each
 * named program is a script that prints the number of test threads and exits with the given
 * status.
 */
export async function runGuest(
    programs: Record<string, number>,
    threads?: number,
) {
    return await inTempDir(async (dir) => {
        for (const [name, status] of Object.entries(programs))
            await writeProgram(
                `${dir}/${name}`,
                `echo "threads: $RUST_TEST_THREADS"; exit ${status}`,
            );

        const script = getGuestScript(Object.keys(programs), dir, threads);
        const r = await Bun.$`sh -c ${script}`.quiet().nothrow();

        return { code: r.exitCode, out: r.stdout.toString() };
    });
}
