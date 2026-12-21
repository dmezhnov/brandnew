import { run } from '../common/run.ts';

/**
 * Deletes the branches of Renovate on origin that no open pull request uses: GitHub closes the
 * pull requests of a replaced history, but keeps their branches. Returns the deleted ones.
 */
export async function deleteLeftBranches(
    open: string[],
    cwd: string,
): Promise<string[]> {
    const heads: string = await run(
        Bun.$`git ls-remote origin ${'refs/heads/renovate/*'}`.cwd(cwd),
        'git ls-remote',
    );
    const left: string[] = heads
        .split('\n')
        .map((line) => line.split('\trefs/heads/')[1] ?? '')
        .filter((branch) => branch && !open.includes(branch));

    if (left.length)
        await run(
            Bun.$`git push -q origin --delete ${left}`.cwd(cwd),
            `git push --delete ${left.join(' ')}`,
        );

    return left;
}
