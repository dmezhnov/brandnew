import type { Job } from './job.ts';

/** Whether GitHub gave up on the job before any machine took it: nothing of it has run. */
export function isLost(job: Job): boolean {
    return (
        ['cancelled', 'failure'].includes(job.conclusion ?? '') &&
        !job.runner_id &&
        job.steps.length === 0
    );
}
