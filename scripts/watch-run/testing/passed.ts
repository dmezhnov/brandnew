import type { Job } from '../job.ts';

/** A green job. */
export const PASSED: Job = {
    name: 'linux',
    conclusion: 'success',
    runner_id: 7,
    steps: [{}],
};
