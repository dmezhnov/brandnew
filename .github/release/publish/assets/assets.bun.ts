// Collects the release assets: the archives of the targets the gate lets out, plus SHA256SUMS.
// Usage: bun .github/release/publish/assets/assets.bun.ts <version> <publish-list> <dist-dir> <out-dir>
//   <publish-list>  triples to publish, one per line (written by release-gate.bun.ts)
//   <dist-dir>      every archive the build jobs uploaded
//   <out-dir>       receives the published archives and SHA256SUMS (`sha256sum -c` format)
// An archive in <dist-dir> of a target outside the list is not published.

import { collect } from './collect.ts';

/** Collects the archives of the publish list. */
async function main(): Promise<void> {
    const [version, list, distDir, outDir]: string[] = Bun.argv.slice(2);

    if (!version || !list || !distDir || !outDir)
        throw new Error(
            'usage: assets.bun.ts <version> <publish-list> <dist-dir> <out-dir>',
        );

    const triples: string[] = (await Bun.file(list).text())
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
    const files: string[] = await collect(version, triples, distDir, outDir);

    console.log(`${files.length - 1} archives + SHA256SUMS in ${outDir}`);
}

if (import.meta.main) await main();
