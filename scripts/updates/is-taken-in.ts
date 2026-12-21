import { run } from '../common/run.ts';
import type { Update } from './update.ts';

/**
 * Whether the files of the directory have the changes of the pull request already: then its
 * diff can be undone in them. No context lines, since other updates change the lines around.
 */
export async function isTakenIn(update: Update, cwd: string): Promise<boolean> {
    const { number, headRefOid }: Update = update;

    await run(
        Bun.$`git fetch -q origin refs/heads/test refs/pull/${number}/head`.cwd(
            cwd,
        ),
        `git fetch of pull request ${number}`,
    );

    const test: string = await run(
        Bun.$`git ls-remote origin refs/heads/test`.cwd(cwd),
        'git ls-remote',
    );
    const [base = '']: string[] = test.split('\t');
    const patch: Bun.$.ShellOutput =
        await Bun.$`git diff -U0 ${base}...${headRefOid}`
            .cwd(cwd)
            .quiet()
            .nothrow();

    if (patch.exitCode !== 0)
        throw new Error(
            `git diff of pull request ${number} failed (exit ${patch.exitCode}): ${patch.stderr.toString().trim()}`,
        );

    const undo: Bun.$.ShellOutput =
        await Bun.$`git apply --reverse --check --unidiff-zero < ${patch.stdout}`
            .cwd(cwd)
            .quiet()
            .nothrow();

    return undo.exitCode === 0;
}
