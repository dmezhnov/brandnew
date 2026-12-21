import { run } from '../common/run.ts';
import type { Update } from './update.ts';

/** The open pull requests of Renovate in the repository of the directory. */
export async function getOpenUpdates(): Promise<Update[]> {
    const fields: string = 'number,title,headRefOid';
    const found: string = await run(
        Bun.$`gh pr list --state open --author app/renovate --limit 100 --json ${fields}`,
        'gh pr list',
    );

    return JSON.parse(found) as Update[];
}
