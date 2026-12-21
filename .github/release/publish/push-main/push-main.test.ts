import { describe, expect, test } from 'bun:test';
import { getMain } from './get-main.ts';
import { pushMain } from './push-main.ts';
import { getRefs } from './testing/get-refs.ts';
import type { Repo } from './testing/repo.ts';
import { withRepo } from './testing/with-repo.ts';

describe('moving main and the tag to the tested commit', () => {
    test('a commit without a parent replaces the history', async () => {
        await withRepo(async (repo) => {
            const head: string = await repo.commit('--amend', '-m', 'two');

            await pushMain('v0.1.0', repo.released, repo.dir);
            expect(await getRefs(repo)).toEqual({ main: head, 'v0.1.0': head });
        });
    });

    test('a new version goes on top', async () => {
        await withRepo(async (repo) => {
            const { released }: Repo = repo;
            const head: string = await repo.commit('-m', 'two');

            await pushMain('v0.1.1', released, repo.dir);
            expect(await getRefs(repo)).toEqual({
                main: head,
                'v0.1.0': released,
                'v0.1.1': head,
            });
        });
    });

    test('a commit with a parent never replaces the history', async () => {
        await withRepo(async (repo) => {
            const { released }: Repo = repo;

            await repo.commit('--amend', '-m', 'other history');
            await repo.commit('-m', 'two');
            await expect(
                pushMain('v0.1.1', released, repo.dir),
            ).rejects.toThrow('git push');
            expect(await getRefs(repo)).toEqual({
                main: released,
                'v0.1.0': released,
            });
        });
    });

    test.each(['on top', 'in place'])(
        'nothing is pushed when main moved during the run, a commit %s',
        async (place) => {
            await withRepo(async (repo) => {
                const { released }: Repo = repo;
                const moved: string = await repo.commit('-m', 'moved');

                await repo.git('push', '-q', 'origin', 'main');

                if (place === 'in place') {
                    await repo.git('reset', '-q', '--soft', released);
                    await repo.commit('--amend', '-m', 'two');
                } else await repo.commit('-m', 'two');

                await expect(
                    pushMain('v0.1.0', released, repo.dir),
                ).rejects.toThrow('main moved during the run');
                expect(await getRefs(repo)).toEqual({
                    main: moved,
                    'v0.1.0': released,
                });
            });
        },
    );

    test('a second run of the job ends the same', async () => {
        await withRepo(async (repo) => {
            const head: string = await repo.commit('--amend', '-m', 'two');

            await pushMain('v0.1.0', repo.released, repo.dir);
            await pushMain('v0.1.0', repo.released, repo.dir);
            expect(await getRefs(repo)).toEqual({ main: head, 'v0.1.0': head });
        });
    });

    test('main is read from origin', async () => {
        await withRepo(async (repo) => {
            await repo.commit('-m', 'only here');
            expect(await getMain(repo.dir)).toBe(repo.released);
        });
    });
});
