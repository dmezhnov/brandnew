import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getFamily } from '../get-family.ts';
import { getJob } from './get-job.ts';
import { getJobName } from './get-job-name.ts';
import { putBetween } from './put-between.ts';

/**
 * The text of publish.yml with one job for every target, none for those of a paused family;
 * the release waits for them all.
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

    const jobs: string = active
        .map((t) => getJob(t.triple, getFamily(t, families).job))
        .join('\n');
    const needs: string = active
        .map(({ triple }) => `            - ${triple}\n`)
        .join('');

    return putBetween(putBetween(workflow, 'targets', jobs), 'needs', needs);
}
