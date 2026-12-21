import { run } from '../common/run.ts';
import type { Job } from './job.ts';

/** The jobs of the last attempt of a run. */
export async function getJobs(runId: string): Promise<Job[]> {
    // GitHub answers 502 to pages of 100 such jobs.
    const path: string = `repos/{owner}/{repo}/actions/runs/${runId}/jobs?per_page=30`;
    const pages: string = await run(
        Bun.$`gh api --paginate --slurp ${path}`,
        'gh api jobs',
    );

    return (JSON.parse(pages) as { jobs: Job[] }[]).flatMap((p) => p.jobs);
}
