// Makes a Linux gnu toolchain copied from its toolchain_image (targets.toml) work here and
// link for the glibc of the target's min, which may be older than that of the image.
// Usage: bun .github/release/build/gnu-toolchain/gnu-toolchain.bun.ts <entry as JSON> <dir>
//   The entry is that of the target in the output of plan.bun.ts.
// Prints the path of the linker.

import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { download } from '../../common/download.ts';
import { unpackDeb } from '../../common/unpack-deb.ts';
import type { Entry } from '../../plan/config/entry.ts';
import { replaceGlibc } from './replace-glibc.ts';
import { setUpLinker } from './set-up-linker.ts';

/** Sets up the toolchain named on the command line. */
async function main(): Promise<void> {
    const [json, dir]: string[] = Bun.argv.slice(2);

    if (!json || !dir)
        throw new Error('usage: gnu-toolchain.bun.ts <entry as JSON> <dir>');

    const { triple, min_libs } = JSON.parse(json) as Entry;

    await inTempDir(async (root) => {
        for (const { url, sha512 } of min_libs)
            await unpackDeb(await download(url, 'sha512', sha512), root);

        await replaceGlibc(root, dir);
    });
    console.log(await setUpLinker(triple, dir));
}

if (import.meta.main) await main();
