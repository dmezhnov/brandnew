import { run } from '../common/run.ts';

/** Makes a detached git worktree in dir with the files of the tree. */
export async function checkOut(tree: string, dir: string): Promise<void> {
    await run(
        Bun.$`git worktree add -q --detach ${dir} HEAD`,
        'git worktree add',
    );
    await run(
        Bun.$`git read-tree -u --reset ${tree}`.cwd(dir),
        'git read-tree',
    );
}
