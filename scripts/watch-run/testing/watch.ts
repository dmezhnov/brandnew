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
    let restarts: number = 0;
    let broken: number = breaks;
    const jobs: () => Job[] = () => attempts[restarts] ?? [];
    const isGreen: boolean = await watchRun('1', {
        watch: () => Promise.resolve(),
        getConclusion: () => {
            if (broken) {
                broken--;
                return Promise.resolve('');
            }

            const isRed: boolean = jobs().some(
                (j) => j.conclusion !== 'success',
            );

            return Promise.resolve(isRed ? 'failure' : 'success');
        },
        getJobs: () => Promise.resolve(jobs()),
        restart: () => {
            restarts++;
            return Promise.resolve();
        },
    });

    return [isGreen, restarts];
}
