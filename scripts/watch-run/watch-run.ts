import { getLost } from './get-lost.ts';
import { GH } from './gh.ts';
import type { Github } from './github.ts';
import { MAX_RESTARTS } from './max-restarts.ts';

/**
 * Streams a run until it ends; returns whether it is green. Starts the jobs again that
 * GitHub found no machine for, as happens with macOS arm64.
 */
export async function watchRun(
    runId: string,
    github: Github = GH,
): Promise<boolean> {
    for (let restarts = 0; ;) {
        if (await github.watch(runId)) return true;
        if (!(await github.isOver(runId))) continue;

        const lost = getLost(await github.getJobs(runId));

        if (!lost.length || restarts === MAX_RESTARTS) return false;

        console.log(`no machine for ${lost.join(', ')}: started again`);
        await github.restart(runId);
        restarts++;
    }
}
