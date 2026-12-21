import type { Repo } from './repo.ts';

/** The branches and tags of origin with their commits. */
export async function getRefs(repo: Repo): Promise<Record<string, string>> {
    const lines: string = await repo.git(
        'ls-remote',
        '--heads',
        '--tags',
        'origin',
    );

    return Object.fromEntries(
        lines.split('\n').map((line) => {
            const [sha = '', ref = '']: string[] = line.split('\t');

            return [ref.replace(/^refs\/(heads|tags)\//, ''), sha];
        }),
    );
}
