import { run } from '../../../../scripts/common/run.ts';
import { copyBinaries } from '../../common/copy-binaries.ts';
import { copy } from '../../common/copy.ts';
import { buildTests } from './build-tests.ts';

/**
 * Builds the tests and copies them with new and brandnew into the directory share of
 * a new temporary directory root; names are the test programs.
 */
export async function stageTests(
    triple: string,
): Promise<{ root: string; share: string; names: string[] }> {
    const executables = buildTests(triple);
    const root = await run(Bun.$`mktemp -d`, 'mktemp');
    const share = `${root}/share`;

    await run(Bun.$`mkdir -p ${share}/libs`, 'mkdir');

    const names = executables.map((exe, i) => `t${i}-${exe.split('/').pop()}`);

    for (const [i, exe] of executables.entries())
        await copy(exe, `${share}/${names[i]}`);

    await copyBinaries(`target/${triple}/release`, share);
    return { root, share, names };
}
