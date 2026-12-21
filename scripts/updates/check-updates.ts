import { isTakenIn } from './is-taken-in.ts';
import type { Update } from './update.ts';

/**
 * Fails when the files of the directory lack an update that Renovate proposes: a republish
 * replaces the history of test, and GitHub then closes the pull requests into it.
 */
export async function checkUpdates(
    updates: Update[],
    cwd: string,
): Promise<void> {
    const missing: string[] = [];

    for (const update of updates)
        if (!(await isTakenIn(update, cwd)))
            missing.push(`#${update.number} ${update.title}`);

    if (missing.length)
        throw new Error(
            `updates of Renovate are not taken in:\n${missing.join('\n')}\nTake each in: git fetch origin pull/<number>/head && git cherry-pick FETCH_HEAD; or leave them out: --skip-updates`,
        );
}
