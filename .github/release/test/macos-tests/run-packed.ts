import { getRootCommand } from '../../common/get-root-command.ts';
import { getFailure } from '../common/get-failure.ts';
import { getGuestScript } from '../common/get-guest-script.ts';
import { GUEST_DIR } from '../common/guest-dir.ts';
import { tee } from '../common/tee.ts';
import { unpackTests } from '../common/unpack-tests.ts';

/**
 * Unpacks the tests of pack-tests.bun.ts, puts new and brandnew of the release archive in
 * place of theirs and runs all as root and as a user; throws when a test fails.
 */
export async function runPacked(tests: string, archive: string): Promise<void> {
    const names: string[] = await unpackTests(tests, archive, GUEST_DIR);

    await Bun.write(`${GUEST_DIR}/run.sh`, getGuestScript(names));

    // Every user may enter /tmp, but not the temporary directory of the job.
    const { code, out }: { code: number; out: string } = await tee(
        getRootCommand(['sh', `${GUEST_DIR}/run.sh`], {
            ...Bun.env,
            TMPDIR: '/tmp',
        }),
    );
    const why: string = getFailure(code, out, names.length);

    if (why) throw new Error(why);
}
