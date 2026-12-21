// Writes the matrix of every family of targets.toml into .github/workflows/publish.yml.
// Usage: mise run target-jobs

import type { Config } from '../config/config.ts';
import { readConfig } from '../config/read-config.ts';
import { putJobs } from './put-jobs.ts';
import { WORKFLOW_PATH } from './workflow-path.ts';

/** Rewrites the generated parts of publish.yml. */
async function main(): Promise<void> {
    const { target, family }: Config = await readConfig();
    const workflow: string = await Bun.file(WORKFLOW_PATH).text();

    await Bun.write(WORKFLOW_PATH, putJobs(workflow, target, family));
}

if (import.meta.main) await main();
