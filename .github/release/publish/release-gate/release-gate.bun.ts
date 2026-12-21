// Decides whether a release may go out, from the per-target CI results.
// Usage: bun .github/release/publish/release-gate/release-gate.bun.ts <results-dir> <notes-out> <publish-out>
//   <results-dir>  result-<triple>.json files: {"triple", "build", "test"},
//                  each step "success" | "failure" | "skipped" | "cancelled"
//                  and min-<triple>.json of the jobs with the oldest version: {"triple", "test"}
//   <notes-out>    markdown appended to the release notes (empty when all passed)
//   <publish-out>  triples whose archives are published, one per line
// Exit 1 when a target outside .github/release/non-blocking.toml failed or reported nothing.

import { getVerdict } from './get-verdict.ts';
import { readMinTargets } from './read-min-targets.ts';
import { readMinOutcomes } from './read-min-outcomes.ts';
import { readNonBlocking } from './read-non-blocking.ts';
import { readResults } from './read-results.ts';
import { readTargets } from './read-targets.ts';
import type { Verdict } from './verdict.ts';

/**
 * Writes the release notes and the publish list; exits with 1 when a target blocks the
 * release.
 */
async function main(): Promise<void> {
    const [resultsDir, notesOut, publishOut]: string[] = Bun.argv.slice(2);

    if (!resultsDir || !notesOut || !publishOut)
        throw new Error(
            'usage: release-gate.bun.ts <results-dir> <notes-out> <publish-out>',
        );

    const v: Verdict = getVerdict(
        await readTargets(),
        await readNonBlocking(),
        await readResults(resultsDir),
        await readMinOutcomes(resultsDir, await readMinTargets()),
    );

    await Bun.write(notesOut, v.notes);
    await Bun.write(publishOut, v.publish.join('\n') + '\n');
    console.log(
        `publish ${v.publish.length}, left out ${v.skipped.length}, blocking ${v.blocking.length}`,
    );
    for (const b of v.blocking) console.error(`::error::${b}`);
    if (v.blocking.length) process.exit(1);
}

if (import.meta.main) await main();
