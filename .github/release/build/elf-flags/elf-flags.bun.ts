// Clears the DT_FLAGS_1 bits an old loader does not know, so it does not warn on every run.
// Usage: bun .github/release/build/elf-flags/elf-flags.bun.ts <allowed> <file>...
//   <allowed>  comma-separated DF_1_* names the loader accepts, e.g. NOW,GLOBAL,NODELETE
//              (Android 6.0-7.1 warn "unsupported flags DT_FLAGS_1" about any other bit).
// A file without a dynamic section or without DT_FLAGS_1 is left as it is.

import { clearFile } from './clear-file.ts';
import { getMask } from './get-mask.ts';

/** Clears the flags of the files named on the command line. */
async function main(): Promise<void> {
    const [allowed, ...files]: string[] = Bun.argv.slice(2);

    if (!allowed || !files.length)
        throw new Error('usage: elf-flags.bun.ts <allowed> <file>...');

    const names: string[] = allowed.split(',').map((s) => s.trim());
    const mask: number = getMask(names.filter(Boolean));

    for (const f of files) console.log(`${f}: ${await clearFile(f, mask)}`);
}

if (import.meta.main) await main();
