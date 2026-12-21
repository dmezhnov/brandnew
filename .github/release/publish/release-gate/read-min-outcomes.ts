import type { MinOutcomes } from './min-outcomes.ts';

/**
 * What the shared VM with the oldest supported version reported about these targets, by
 * min-<triple>.json in dir.
 */
export async function readMinOutcomes(
    dir: string,
    triples: string[],
): Promise<MinOutcomes> {
    const outcomes: MinOutcomes = {};

    for (const triple of triples) {
        const file: Bun.BunFile = Bun.file(`${dir}/min-${triple}.json`);

        outcomes[triple] = (await file.exists())
            ? ((await file.json()) as { test: string }).test
            : 'not reported';
    }

    return outcomes;
}
