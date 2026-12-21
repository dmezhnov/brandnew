// Lets a BSD target link with the libraries of its min, older than those of its
// toolchain_image (targets.toml link_min).
// Usage: bun .github/release/build/min-libs/min-libs.bun.ts <entry as JSON> <sysroot>
//   The entry is that of the target in the output of plan.bun.ts.

import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { run } from '../../../../scripts/common/run.ts';
import type { Entry } from '../../plan/config/entry.ts';
import { fetchRoot } from '../../test/vm-tests/chroot/fetch-root.ts';
import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import { replaceLibs } from './replace-libs.ts';
import { unpackLibs } from './unpack-libs.ts';

/** Replaces the libraries of the sysroot named on the command line. */
async function main(): Promise<void> {
    const [json, sysroot]: string[] = Bun.argv.slice(2);

    if (!json || !sysroot)
        throw new Error('usage: min-libs.bun.ts <entry as JSON> <sysroot>');

    const { triple, libs, old_vm } = JSON.parse(json) as Entry;

    if (!old_vm?.downgrade) throw new Error(`${triple} has no sets of its min`);

    const sets: VmRoot[] = old_vm.downgrade.sets;

    await inTempDir(async (dir) => {
        for (const set of sets) {
            await fetchRoot(set, `${dir}/set.tar.xz`);
            await unpackLibs(`${dir}/set.tar.xz`, dir);
            await run(Bun.$`rm ${dir}/set.tar.xz`, 'rm');
        }

        await replaceLibs(dir, sysroot, libs);
    });
    console.log(`linked for ${old_vm.release}: ${libs.join(', ')}`);
}

if (import.meta.main) await main();
