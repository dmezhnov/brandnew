// Packs the tests of a target for the job that runs them again on its oldest version.
// Usage: bun .github/release/test/common/pack-tests.bun.ts <entry as JSON> <out.tar.gz>
//   The entry is that of the target in the output of plan.bun.ts.
//   Inside: the test programs, their names (names.json), new, brandnew and run_as, the
//   sysroot libraries that the guest of the oldest version lacks (from BRANDNEW_SYSROOT)
//   and root.tgz (BRANDNEW_ROOT_TGZ), if any.

import { run } from '../../../../scripts/common/run.ts';
import { copy } from '../../common/copy.ts';
import type { Entry } from '../../plan/config/entry.ts';
import { stageLibs } from '../vm-tests/stage-libs.ts';
import { stageTests } from './stage-tests.ts';

/** Builds the tests, unless they are built, and packs them. */
async function main(): Promise<void> {
    const [json, out]: string[] = Bun.argv.slice(2);

    if (!json || !out)
        throw new Error(
            'usage: pack-tests.bun.ts <entry as JSON> <out.tar.gz>',
        );

    const { triple, old_vm } = JSON.parse(json) as Entry;
    const { share, names }: { share: string; names: string[] } =
        await stageTests(triple);

    await stageLibs(old_vm?.libs ?? [], share);

    if (Bun.env.BRANDNEW_ROOT_TGZ)
        await copy(Bun.env.BRANDNEW_ROOT_TGZ, `${share}/root.tgz`);

    await Bun.write(`${share}/names.json`, JSON.stringify(names));
    // An archive, for the artifacts of GitHub lose the modes of files.
    await run(Bun.$`tar -czf ${out} -C ${share} .`, 'tar');
}

if (import.meta.main) await main();
