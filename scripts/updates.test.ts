import { describe, expect, test } from 'bun:test';
import { checkUpdates } from './updates/check-updates.ts';
import { withUpdates } from './updates/testing/with-updates.ts';

describe('the updates of Renovate before a republish', () => {
    test('each one that the files lack is named', async () => {
        await withUpdates(async (dir, updates) => {
            await expect(checkUpdates(updates, dir)).rejects.toThrow(
                'not taken in:\n#1 Update a\n#2 Update b\n',
            );
            await Bun.write(`${dir}/versions`, 'a 2\nb 1\n');
            await expect(checkUpdates(updates, dir)).rejects.toThrow(
                'not taken in:\n#2 Update b\n',
            );
        });
    });

    test('nothing stops a republish with all of them, committed or not', async () => {
        await withUpdates(async (dir, updates) => {
            await Bun.write(`${dir}/versions`, 'a 2\nb 2\n');
            await checkUpdates(updates, dir);
            await Bun.$`git -c user.name=t -c user.email=t@localhost commit -q -a -m two`
                .cwd(dir)
                .quiet();
            await checkUpdates(updates, dir);
        });
    });

    test('another version is not the proposed one', async () => {
        await withUpdates(async (dir, updates) => {
            await Bun.write(`${dir}/versions`, 'a 3\nb 2\n');
            await expect(checkUpdates(updates, dir)).rejects.toThrow(
                'not taken in:\n#1 Update a\n',
            );
        });
    });

    test('no updates are fine', async () => {
        await withUpdates(async (dir) => {
            await checkUpdates([], dir);
        });
    });
});
