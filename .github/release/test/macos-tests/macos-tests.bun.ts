// Runs the packed tests of a macOS target on this machine, which must have the oldest
// supported version, with the programs of the release archive.
// Usage: bun .github/release/test/macos-tests/macos-tests.bun.ts <tests.tar.gz> <archive.tar.gz> <min>

import { output } from '../../common/output.ts';
import { checkMacos } from './check-macos.ts';
import { runPacked } from './run-packed.ts';

/** Runs the tests and throws when one fails or the system is not min. */
async function main(): Promise<void> {
    const [tests, archive, min]: string[] = Bun.argv.slice(2);

    if (!tests || !archive || !min)
        throw new Error(
            'usage: macos-tests.bun.ts <tests.tar.gz> <archive.tar.gz> <min>',
        );

    checkMacos(await output(['sw_vers', '-productVersion']), min);
    await runPacked(tests, archive);
}

if (import.meta.main) await main();
