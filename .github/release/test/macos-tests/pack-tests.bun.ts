// Packs the tests of a macOS target for a machine with the oldest supported version.
// Usage: bun .github/release/test/macos-tests/pack-tests.bun.ts <triple> <out.tar.gz>
//   Inside: the test programs, new, brandnew, run_as and run.sh, which runs them all.

import { run } from '../../../../scripts/common/run.ts';
import { getGuestScript } from '../common/get-guest-script.ts';
import { stageTests } from '../common/stage-tests.ts';

/** Builds the tests, unless they are built, and packs them. */
async function main(): Promise<void> {
    const [triple, out]: string[] = Bun.argv.slice(2);

    if (!triple || !out)
        throw new Error('usage: pack-tests.bun.ts <triple> <out.tar.gz>');

    const { share, names }: { share: string; names: string[] } =
        await stageTests(triple);

    await Bun.write(`${share}/run.sh`, getGuestScript(names));
    await Bun.write(`${share}/names.json`, JSON.stringify(names));
    // An archive, for the artifacts of GitHub lose the modes of files.
    await run(Bun.$`tar -czf ${out} -C ${share} .`, 'tar');
}

if (import.meta.main) await main();
