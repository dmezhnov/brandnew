import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';
import { getFamily } from '../get-family.ts';
import { hasMinRun } from '../has-min-run.ts';
import { getMinIso } from '../settings/get-min-iso.ts';
import { getJob } from './get-job.ts';
import { getMinJobId } from './get-min-job-id.ts';
import { getMinJob } from './get-min-job.ts';
import { getMinMatrix } from './get-min-matrix.ts';
import { getNeeds } from './get-needs.ts';
import { putBetween } from '../../common/put-between.ts';

/**
 * The text of publish.yml with a matrix for every family that has targets and is not paused,
 * and one more job or matrix for its tests on the oldest version, if any; the release waits for them all.
 */
export function putJobs(
    workflow: string,
    targets: Target[],
    families: Record<string, Family>,
): string {
    const jobs: Map<string, string> = new Map();

    for (const t of targets) {
        const family: Family = getFamily(t, families);

        if (family.paused) continue;

        jobs.set(t.family, getJob(t.family, family.job));

        if (getMinIso(t, family) && family.min)
            jobs.set(getMinJobId(t.family), getMinJob(t.family, family.min));
        else if (hasMinRun(t, family))
            jobs.set(getMinJobId(t.family), getMinMatrix(t.family, family.job));
    }

    return putBetween(
        putBetween(workflow, 'targets', [...jobs.values()].join('\n')),
        'needs',
        getNeeds([...jobs.keys()]),
    );
}
