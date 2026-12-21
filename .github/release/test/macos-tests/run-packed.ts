import { run } from '../../../../scripts/common/run.ts';
import { getRootCommand } from '../../common/get-root-command.ts';
import { getFailure } from '../common/get-failure.ts';
import { GUEST_DIR } from '../common/guest-dir.ts';
import { tee } from '../common/tee.ts';

/**
 * Unpacks the tests of pack-tests.bun.ts, puts new and brandnew of the release archive in
 * place of theirs and runs all as root and as a user; throws when a test fails.
 */
export async function runPacked(tests: string, archive: string): Promise<void> {
    await run(Bun.$`mkdir ${GUEST_DIR}`, 'mkdir');
    await run(Bun.$`tar -xzf ${tests} -C ${GUEST_DIR}`, 'tar');
    await run(Bun.$`rm ${GUEST_DIR}/new ${GUEST_DIR}/brandnew`, 'rm');
    await run(
        Bun.$`tar -xzf ${archive} -C ${GUEST_DIR} --strip-components 1`,
        'tar',
    );

    const names = (await Bun.file(
        `${GUEST_DIR}/names.json`,
    ).json()) as string[];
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
