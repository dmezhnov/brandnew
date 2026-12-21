import { retry } from '../../.github/release/common/retry/retry.ts';
import { run } from '../common/run.ts';
import { getJobs } from './get-jobs.ts';
import type { Github } from './github.ts';

/** GitHub through its command gh. */
export const GH: Github = {
    watch: async (runId) => {
        const r = await Bun.$`gh run watch ${runId} --exit-status`.nothrow();

        // Not at once again, if it was GitHub that failed.
        if (r.exitCode !== 0) await Bun.sleep(10_000);
        return r.exitCode === 0;
    },
    isOver: async (runId) => {
        const status = await retry(() =>
            run(
                Bun.$`gh run view ${runId} --json status --jq .status`,
                'gh run view',
            ),
        );

        return status === 'completed';
    },
    getJobs: (runId) => retry(() => getJobs(runId)),
    restart: async (runId) => {
        await run(Bun.$`gh run rerun ${runId} --failed`, 'gh run rerun');
        // Until the new attempt is registered, the run still counts as ended.
        await Bun.sleep(10_000);
    },
};
