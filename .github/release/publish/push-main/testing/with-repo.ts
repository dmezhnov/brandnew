import { inTempDir } from '../../../../../scripts/common/in-temp-dir.ts';
import { output } from '../../../common/output.ts';
import type { Repo } from './repo.ts';

/** Calls use with a new clone of a new origin, removed afterwards. */
export async function withRepo(
    use: (repo: Repo) => Promise<void>,
): Promise<void> {
    await inTempDir(async (temp) => {
        const [origin, dir]: [string, string] = [
            `${temp}/origin`,
            `${temp}/work`,
        ];
        const author: string[] = [
            '-c',
            'user.name=t',
            '-c',
            'user.email=t@localhost',
        ];
        const git: (...args: string[]) => Promise<string> = async (
            ...args: string[]
        ) => (await output(['git', ...author, ...args], dir)).trim();
        const commit: (...args: string[]) => Promise<string> = async (
            ...args: string[]
        ) => {
            await git('commit', '-q', '--allow-empty', ...args);
            return git('rev-parse', 'HEAD');
        };

        await output(['git', 'init', '-q', '--bare', '-b', 'main', origin]);
        await output(['git', 'init', '-q', '-b', 'main', dir]);
        await git('remote', 'add', 'origin', origin);

        const released: string = await commit('-m', 'one');

        await git('push', '-q', 'origin', 'main', 'main:refs/tags/v0.1.0');
        await use({ dir, released, git, commit });
    });
}
