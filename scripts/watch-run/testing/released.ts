import type { Job } from '../job.ts';
import { RELEASE_JOB } from '../release-job.ts';
import { PASSED } from './passed.ts';

/** The release job of a run whose release is out. */
export const RELEASED: Job = { ...PASSED, name: RELEASE_JOB };
