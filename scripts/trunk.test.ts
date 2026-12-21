import { expect, test } from 'bun:test';
import { inTempDir } from './common/in-temp-dir.ts';
import { runTrunk } from './trunk/testing/run-trunk.ts';
import { writeLauncher } from './trunk/testing/write-launcher.ts';

test('the launcher runs under bun without node, with its arguments and exit code', async () => {
    await inTempDir(async (dir) => {
        await writeLauncher(dir);

        const r: Bun.SyncSubprocess<'pipe', 'pipe'> = runTrunk(
            dir,
            'check',
            '--all',
            'a b',
        );

        expect(r.stderr.toString()).toBe('');
        expect(JSON.parse(r.stdout.toString())).toEqual({
            bun: Bun.version,
            args: ['check', '--all', 'a b'],
        });
        expect(r.exitCode).toBe(3);
    });
});

test('a missing launcher is an error that names the path', async () => {
    await inTempDir(async (dir) => {
        const r: Bun.SyncSubprocess<'pipe', 'pipe'> = runTrunk(dir);

        expect(r.exitCode).toBe(1);
        expect(r.stderr.toString()).toContain(
            `no trunk launcher at ${dir}/node_modules/`,
        );
    });
});
