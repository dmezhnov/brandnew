import type { Job } from '../job.ts';
import { RELEASE_JOB } from '../release-job.ts';
import { FAILED } from './failed.ts';

/** The release job of a red run. */
export const GATE: Job = { ...FAILED, name: RELEASE_JOB };
