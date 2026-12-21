import { run } from '../../../../scripts/common/run.ts';
import { BINARIES } from '../../publish/package/binaries.ts';
import { checkSamePrograms } from './check-same-programs.ts';

/**
 * Unpacks the tests of pack-tests.bun.ts into the new directory dir, with new and brandnew
 * of the release archive, which must be the tested ones; returns the names of the test
 * programs.
 */
export async function unpackTests(
    tests: string,
    archive: string,
    dir: string,
): Promise<string[]> {
    await run(Bun.$`mkdir ${dir}`, 'mkdir');
    await run(Bun.$`tar -xzf ${tests} -C ${dir}`, 'tar');

    const tested: string = await run(Bun.$`mktemp -d`, 'mktemp');

    await run(
        Bun.$`mv ${BINARIES.map((name) => `${dir}/${name}`)} ${tested}`,
        'mv',
    );
    await run(Bun.$`tar -xzf ${archive} -C ${dir} --strip-components 1`, 'tar');
    await checkSamePrograms(tested, dir, BINARIES);
    await run(Bun.$`rm -r ${tested}`, 'rm');
    return (await Bun.file(`${dir}/names.json`).json()) as string[];
}
