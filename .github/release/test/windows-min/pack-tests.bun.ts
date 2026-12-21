// Collects the test programs of a Windows target, new and brandnew for the VM with the oldest supported version.
// Usage: bun .github/release/test/windows-min/pack-tests.bun.ts <triple> <out-dir>

import { buildTests } from '../common/build-tests.ts';
import { WINDOWS_BINARIES } from './windows-binaries.ts';
import { getFileName } from './get-file-name.ts';

/** Builds the tests, unless they are built, and copies them. */
async function main(): Promise<void> {
    const [triple, out]: string[] = Bun.argv.slice(2);

    if (!triple || !out)
        throw new Error('usage: pack-tests.bun.ts <triple> <out-dir>');

    for (const exe of buildTests(triple))
        await Bun.write(`${out}/${getFileName(exe)}`, Bun.file(exe));

    for (const name of WINDOWS_BINARIES)
        await Bun.write(
            `${out}/${name}`,
            Bun.file(`target/${triple}/release/${name}`),
        );
}

if (import.meta.main) await main();
