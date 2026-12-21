import { run } from '../common/run.ts';

/** The git tree of everything in the working tree, made through a temporary index. */
export async function writeTree(index: string): Promise<string> {
    const realIndex: string = await run(
        Bun.$`git rev-parse --path-format=absolute --git-path index`,
        'git rev-parse',
    );

    await run(Bun.$`cp ${realIndex} ${index}`, 'copy the index');

    const env: { GIT_INDEX_FILE: string; NODE_ENV?: string; TZ?: string } = {
        ...Bun.env,
        GIT_INDEX_FILE: index,
    };

    await run(Bun.$`git add -A`.env(env), 'git add (temporary index)');
    return await run(Bun.$`git write-tree`.env(env), 'git write-tree');
}
