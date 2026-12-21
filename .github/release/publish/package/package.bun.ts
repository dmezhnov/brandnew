// Packs the release archive of one target.
// Usage: bun .github/release/publish/package/package.bun.ts <triple> <version> <bin-dir> <out-dir>
//   <bin-dir>  where cargo put new and brandnew (target/<triple>/release)
// Writes <out-dir>/brandnew-<triple>-v<version>.tar.gz (.zip for windows targets)
// holding the directory brandnew-<triple>-v<version>/ with new, brandnew (with
// the executable suffix the build produced), README.md and LICENSE: the layout
// cargo-binstall looks for by default.

import { pack } from './pack.ts';

/** Packs the target named on the command line and prints the archive's path. */
async function main(): Promise<void> {
    const [triple, version, binDir, outDir]: string[] = Bun.argv.slice(2);

    if (!triple || !version || !binDir || !outDir)
        throw new Error(
            'usage: package.bun.ts <triple> <version> <bin-dir> <out-dir>',
        );

    console.log(
        await pack(
            triple,
            version,
            binDir,
            outDir,
            `${import.meta.dir}/../../../..`,
        ),
    );
}

if (import.meta.main) await main();
