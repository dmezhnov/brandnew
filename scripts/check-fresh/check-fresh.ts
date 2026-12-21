import { run } from '../common/run.ts';
import { checkOut } from './check-out.ts';
import { checkStep } from './check-step.ts';
import { CHECKS } from './checks.ts';
import { writeTree } from './write-tree.ts';

/**
 * Runs mise install, lint, build and test on the working tree as `git add -A` would commit it,
 * in a fresh git worktree with an empty target/ - what CI sees on its fresh checkout,
 * not what earlier local builds left behind. The real index and tree stay untouched.
 * Throws "<step> failed ...; <nothing>" on the first failure.
 */
export async function checkFresh(nothing: string): Promise<void> {
    const tmp: string = await run(Bun.$`mktemp -d`, 'mktemp');
    const dir: string = `${tmp}/tree`;

    try {
        const tree: string = await writeTree(`${tmp}/index`);

        await checkOut(tree, dir);
        for (const step of CHECKS) await checkStep(step, dir, nothing);
    } finally {
        await Bun.$`git worktree remove --force ${dir}`.quiet().nothrow();
        await Bun.$`rm -rf ${tmp}`.quiet().nothrow();
    }
}
