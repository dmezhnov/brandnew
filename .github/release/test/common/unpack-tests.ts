import { run } from '../../../../scripts/common/run.ts';

/**
 * Unpacks the tests of pack-tests.bun.ts into the new directory dir, with new and brandnew
 * of the release archive in place of theirs; returns the names of the test programs.
 */
export async function unpackTests(
    tests: string,
    archive: string,
    dir: string,
): Promise<string[]> {
    await run(Bun.$`mkdir ${dir}`, 'mkdir');
    await run(Bun.$`tar -xzf ${tests} -C ${dir}`, 'tar');
    await run(Bun.$`rm ${dir}/new ${dir}/brandnew`, 'rm');
    await run(Bun.$`tar -xzf ${archive} -C ${dir} --strip-components 1`, 'tar');
    return (await Bun.file(`${dir}/names.json`).json()) as string[];
}
