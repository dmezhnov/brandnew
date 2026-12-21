import type { Job } from './job.ts';

/** What watchRun needs from GitHub. */
export type Github = {
    /** Streams the run until it ends or GitHub fails: its end says nothing of the result. */
    watch: (runId: string) => Promise<void>;
    /** How the run ended, such as success; empty while it goes on. */
    getConclusion: (runId: string) => Promise<string>;
    getJobs: (runId: string) => Promise<Job[]>;
    /** Starts the red jobs again, and those that wait for them. */
    restart: (runId: string) => Promise<void>;
};
