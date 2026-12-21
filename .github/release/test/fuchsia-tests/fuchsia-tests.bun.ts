// Builds the tests of a Fuchsia target and runs them in the emulator of the Fuchsia SDK.
// Usage: bun .github/release/test/fuchsia-tests/fuchsia-tests.bun.ts <triple> <sdk-dir> <product-bundle-dir>
//   <product-bundle-dir>  the minimal.<arch> bundle of the SDK's version (ffx product download)
// Runs on x86_64, the only host the SDK has an emulator for: KVM for x86_64, slow
// emulation for aarch64.
// Fuchsia runs programs only from packages: all test binaries, new and brandnew go into
// the bin directory of one package, with a component for each test binary.

import { output } from '../../common/output.ts';
import { buildPackage } from './build-package.ts';
import { getPackageManifest } from './get-package-manifest.ts';
import { getSdkArch } from './get-sdk-arch.ts';
import { publish } from './publish.ts';
import { runTests } from './run-tests.ts';
import { serve } from './serve.ts';
import { startEmulator } from './start-emulator.ts';
import { stopAll } from './stop-all.ts';
import { writeMeta } from './write-meta.ts';
import { stageTests } from '../common/stage-tests.ts';

/** Packs the tests, runs them in the emulator and throws when one fails. */
async function main(): Promise<void> {
    const [triple, sdk, bundle]: string[] = Bun.argv.slice(2);

    if (!triple || !sdk || !bundle)
        throw new Error(
            'usage: fuchsia-tests.bun.ts <triple> <sdk-dir> <product-bundle-dir>',
        );

    const libraries: string = `${sdk}/arch/${getSdkArch(triple)}`;
    const {
        root,
        share,
        names,
    }: { root: string; share: string; names: string[] } =
        await stageTests(triple);
    const tools: string = `${sdk}/tools/x64`;
    const ffx: string[] = [`${tools}/ffx`, '--isolate-dir', `${root}/ffx`];
    const manifest: string = `${root}/package.manifest`;
    const built: string = `${root}/package`;
    const repository: string = `${root}/repository`;

    await writeMeta(`${tools}/cmc`, root, share, names);
    await Bun.write(manifest, getPackageManifest(share, names, libraries));
    await output([...ffx, 'config', 'analytics', 'disable']);
    await buildPackage(ffx, manifest, built);
    await publish(ffx, built, repository);

    try {
        await startEmulator(ffx, bundle, `${root}/emulator.log`);
        await serve(ffx, repository);

        const failed: string[] = await runTests(ffx, names, root);

        if (failed.length)
            throw new Error(
                `${triple} on Fuchsia: ${failed.length} of ${names.length} test binaries failed: ${failed.join(', ')}`,
            );

        console.log(`${names.length} test binaries passed`);
    } finally {
        await stopAll(ffx);
    }
}

if (import.meta.main) await main();
