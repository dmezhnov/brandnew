import { run } from '../../../../scripts/common/run.ts';
import { unpackTests } from '../common/unpack-tests.ts';

/** Unpacks packed tests and the release archive to what stageTests gives. */
export async function stagePacked(
    tests: string,
    archive: string,
): Promise<{ root: string; share: string; names: string[] }> {
    const root: string = await run(Bun.$`mktemp -d`, 'mktemp');
    const share: string = `${root}/share`;

    return { root, share, names: await unpackTests(tests, archive, share) };
}
