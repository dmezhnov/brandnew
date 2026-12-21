import type { Entry } from './config/entry.ts';
import type { Target } from './config/target.ts';
import type { MinRun } from './min-run.ts';

/** The run on min_iso of every family that has one. */
export function getMinRuns(
    targets: Target[],
    entries: Record<string, Entry>,
): Record<string, MinRun> {
    const runs: Record<string, MinRun> = {};

    for (const { triple, family } of targets) {
        const entry: Entry | undefined = entries[triple];

        if (!entry?.min_iso) continue;

        const run: MinRun | undefined = runs[family];

        runs[family] = {
            iso: entry.min_iso,
            min: entry.min,
            triples: run ? `${run.triples} ${triple}` : triple,
        };
    }

    return runs;
}
