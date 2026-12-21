import type { Job } from './job.ts';

/** What watchRun needs from GitHub. */
export type Github = {
    /** Streams the run; returns whether it ended green. */
    watch: (runId: string) => Promise<boolean>;
    /** Whether the run has ended: the stream also stops when GitHub fails. */
    isOver: (runId: string) => Promise<boolean>;
    getJobs: (runId: string) => Promise<Job[]>;
    /** Starts the red jobs again, and those that wait for them. */
    restart: (runId: string) => Promise<void>;
};
