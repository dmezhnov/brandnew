import { isLost } from './is-lost.ts';
import type { Job } from './job.ts';
import { RELEASE_JOB } from './release-job.ts';

/**
 * The names of the jobs to start again: those that got no machine, if nothing else stops
 * the release. With a job that failed by itself the run stays red anyway.
 */
export function getLost(jobs: Job[]): string[] {
    const red: Job[] = jobs.filter(
        (job) =>
            !['success', 'skipped'].includes(job.conclusion ?? '') &&
            job.name !== RELEASE_JOB,
    );

    return red.every(isLost) ? red.map((job) => job.name) : [];
}
