import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getFamily } from '../get-family.ts';
import { getFamilyJobs } from './get-family-jobs.ts';
import { getJobName } from './get-job-name.ts';
import { getNeeds } from './get-needs.ts';
import { putBetween } from './put-between.ts';

/**
 * The text of publish.yml with one job for every target and a summary of every family, none
 * for a paused family; the release waits for the summaries.
 */
export function putJobs(
    workflow: string,
    targets: Target[],
    families: Record<string, Family>,
): string {
    const active: Target[] = targets.filter(
        (t) => !getFamily(t, families).paused,
    );
    const names: Set<string> = new Set(
        active.map(({ triple }) => getJobName(triple)),
    );

    if (names.size !== active.length)
        throw new Error('two targets have the same job name');

    const used: [string, Family][] = Object.entries(families).filter(([name]) =>
        active.some((t) => t.family === name),
    );
    const jobs: string = used
        .flatMap(([name, family]) =>
            getFamilyJobs(
                name,
                family,
                active.filter((t) => t.family === name),
            ),
        )
        .join('\n');

    return putBetween(
        putBetween(workflow, 'targets', jobs),
        'needs',
        getNeeds(used.map(([name]) => name)),
    );
}
