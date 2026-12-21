import { inTempDir } from '../../../../../scripts/common/in-temp-dir.ts';
import { getGuestScript } from '../../common/get-guest-script.ts';
import { GUEST_DIR } from '../../common/guest-dir.ts';
import { writeProgram } from './write-program.ts';

/**
 * Runs the guest script with the guest directory replaced by a local one, where each
 * named program is a script with the given exit status.
 */
export async function runGuest(programs: Record<string, number>) {
    return await inTempDir(async (dir) => {
        for (const [name, status] of Object.entries(programs))
            await writeProgram(`${dir}/${name}`, `exit ${status}`);

        const script = getGuestScript(Object.keys(programs)).replaceAll(
            GUEST_DIR,
            dir,
        );
        const r = await Bun.$`sh -c ${script}`.quiet().nothrow();

        return { code: r.exitCode, out: r.stdout.toString() };
    });
}
