// Installs the oldest supported Windows in a VM (KVM) and runs there the tests of the targets
// with the programs of their release archives.
// Usage: bun .github/release/test/windows-min/windows-min.bun.ts <iso> <min> <version> <artifacts-dir> <results-dir> <triple>...
//   <iso>            the installation disk
//   <min>            the version it must turn out to be, such as "Server 2016"
//   <artifacts-dir>  tests-<triple>/ and archive-<triple>/ of the targets; one without them
//                    failed before and is left out, the release gate names it
//   <results-dir>    gets min-<triple>.json: {"triple", "test"} of every target that ran
// Exit 1 when a test failed.

import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { getOutcomes } from './get-outcomes.ts';
import { runGuest } from './run-guest.ts';
import { stageCd } from './stage-cd.ts';
import { writeResults } from './write-results.ts';

/** Runs the tests of all delivered targets and writes their results. */
async function main(): Promise<void> {
    const [iso, min, version, artifacts, results, ...triples]: string[] =
        Bun.argv.slice(2);

    if (!iso || !min || !version || !artifacts || !results || !triples.length)
        throw new Error(
            'usage: windows-min.bun.ts <iso> <min> <version> <artifacts-dir> <results-dir> <triple>...',
        );

    await inTempDir(async (dir) => {
        const counts: Record<string, number> = await stageCd(
            `${dir}/cd`,
            artifacts,
            version,
            triples,
        );

        for (const triple of triples)
            if (!counts[triple])
                console.log(`::warning::${triple}: no programs to test`);

        if (!Object.keys(counts).length) return;

        // Whatever stops the guest, the results of an earlier attempt do not stay.
        await writeResults(results, getOutcomes('', counts, min));

        const outcomes: Record<string, string> = getOutcomes(
            await runGuest(dir, iso),
            counts,
            min,
        );

        await writeResults(results, outcomes);

        const failed: string[] = Object.keys(outcomes).filter(
            (triple) => outcomes[triple] !== 'success',
        );

        if (failed.length) throw new Error(`failed: ${failed.join(', ')}`);
    });
}

if (import.meta.main) await main();
