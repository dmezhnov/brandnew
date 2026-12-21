// Makes a Linux gnu toolchain copied from its toolchain_image (targets.toml) work here.
// Usage: bun .github/release/build/gnu-toolchain/gnu-toolchain.bun.ts <triple> <dir>
// Prints the path of the linker.

import { setUpLinker } from './set-up-linker.ts';

/** Sets up the toolchain named on the command line. */
async function main(): Promise<void> {
    const [triple, dir] = Bun.argv.slice(2);

    if (!triple || !dir)
        throw new Error('usage: gnu-toolchain.bun.ts <triple> <dir>');

    console.log(await setUpLinker(triple, dir));
}

if (import.meta.main) await main();
