// Fails when a Windows program needs a DLL that is not a part of Windows: it would not start.
// Usage: bun .github/release/build/windows-dlls/windows-dlls.bun.ts <file>...

import { checkDlls } from './check-dlls.ts';

/** Checks the files named on the command line. */
async function main(): Promise<void> {
    const files = Bun.argv.slice(2);

    if (!files.length) throw new Error('usage: windows-dlls.bun.ts <file>...');

    for (const f of files) {
        const dlls = checkDlls(new Uint8Array(await Bun.file(f).arrayBuffer()));

        console.log(`${f}: ${dlls.join(' ')}`);
    }
}

if (import.meta.main) await main();
