import { writeProgram } from '../../vm-tests/testing/write-program.ts';
import { getOhosScript } from '../get-ohos-script.ts';
import { GUEST_DIR } from '../guest-dir.ts';

/**
 * Runs the guest script with dir as the guest directory and one test program in it, a
 * script with this body.
 */
export async function runGuest(dir: string, body: string) {
    await writeProgram(`${dir}/t0`, body);
    await writeProgram(`${dir}/run_as`, 'shift; exec "$@"');

    const script: string = getOhosScript(['t0']).replaceAll(GUEST_DIR, dir);
    const r: Bun.$.ShellOutput = await Bun.$`sh -c ${script}`.quiet().nothrow();

    return { code: r.exitCode, out: r.stdout.toString() };
}
