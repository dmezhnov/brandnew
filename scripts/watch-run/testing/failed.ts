import type { Job } from '../job.ts';
import { PASSED } from './passed.ts';

/** A job that ran and failed. */
export const FAILED: Job = {
    ...PASSED,
    name: 'dragonfly',
    conclusion: 'failure',
};
