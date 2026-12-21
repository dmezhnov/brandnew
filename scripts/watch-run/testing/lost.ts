import type { Job } from '../job.ts';

/** A job that got no machine. */
export const LOST: Job = {
    name: 'macos',
    conclusion: 'cancelled',
    runner_id: 0,
    steps: [],
};
