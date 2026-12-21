import { inTempDir } from '../../common/in-temp-dir.ts';
import { run } from '../../common/run.ts';
import type { Update } from '../update.ts';

/**
 * Calls use with a clone of an origin that has two pull requests, which change two lines next
 * to each other in the file `versions`.
 */
export async function withUpdates(
    use: (dir: string, updates: Update[]) => Promise<void>,
): Promise<void> {
    await inTempDir(async (temp) => {
        const [origin, dir]: [string, string] = [
            `${temp}/origin`,
            `${temp}/work`,
        ];
        const git: (...args: string[]) => Promise<string> = async (
            ...args: string[]
        ) =>
            run(
                Bun.$`git -c user.name=t -c user.email=t@localhost ${args}`.cwd(
                    dir,
                ),
                `git ${args.join(' ')}`,
            );
        const propose: (
            number: number,
            text: string,
        ) => Promise<string> = async (number: number, text: string) => {
            await git('checkout', '-q', '--detach', 'test');
            await Bun.write(`${dir}/versions`, text);
            await git('commit', '-q', '-a', '-m', `update ${number}`);
            await git('push', '-q', 'origin', `HEAD:refs/pull/${number}/head`);
            return git('rev-parse', 'HEAD');
        };

        await run(Bun.$`git init -q --bare -b test ${origin}`, 'git init');
        await run(Bun.$`git init -q -b test ${dir}`, 'git init');
        await git('remote', 'add', 'origin', origin);
        await Bun.write(`${dir}/versions`, 'a 1\nb 1\n');
        await git('add', '-A');
        await git('commit', '-q', '-m', 'one');
        await git('push', '-q', 'origin', 'test');

        const a: string = await propose(1, 'a 2\nb 1\n');
        const b: string = await propose(2, 'a 1\nb 2\n');

        await git('checkout', '-q', 'test');
        await use(dir, [
            { number: 1, title: 'Update a', headRefOid: a },
            { number: 2, title: 'Update b', headRefOid: b },
        ]);
    });
}
