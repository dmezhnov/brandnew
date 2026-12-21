import type { Job } from './job.ts';
import { RELEASE_JOB } from './release-job.ts';

/** Whether the release is out: its job may pass in a run that is red for a job without a machine. */
export function isReleased(jobs: Job[]): boolean {
    return jobs.some(
        (job) => job.name === RELEASE_JOB && job.conclusion === 'success',
    );
}
