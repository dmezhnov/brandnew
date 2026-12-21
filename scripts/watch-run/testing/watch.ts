import type { Job } from '../job.ts';
import { watchRun } from '../watch-run.ts';

/**
 * Watches a run whose attempts end with these jobs; returns the result and the restarts.
 * breaks: how often the stream stops before the end of the run.
 */
export async function watch(
    attempts: Job[][],
    breaks = 0,
): Promise<[boolean, number]> {
    let restarts = 0;
    let broken = breaks;
    const jobs = () => attempts[restarts] ?? [];
    const isGreen = await watchRun('1', {
        watch: () =>
            Promise.resolve(
                !broken && jobs().every((j) => j.conclusion === 'success'),
            ),
        isOver: () => Promise.resolve(!broken || broken-- === 0),
        getJobs: () => Promise.resolve(jobs()),
        restart: () => {
            restarts++;
            return Promise.resolve();
        },
    });

    return [isGreen, restarts];
}
