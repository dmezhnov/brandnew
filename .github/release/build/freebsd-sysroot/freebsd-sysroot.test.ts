import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { getDisk } from './testing/get-disk.ts';
import type { OfflineRun } from './testing/offline-run.ts';
import { runOffline } from './testing/run-offline.ts';
import { ufsPartition } from './ufs-partition.ts';

describe('the image cannot be downloaded', () => {
    test('libraries of an earlier run stay, and are not called new', async () => {
        await inTempDir(async (dir) => {
            await Bun.write(`${dir}/os/root.tgz`, 'old');
            await Bun.write(`${dir}/os/sysroot/libc.so`, 'old');

            const { code, text, outputs }: OfflineRun = await runOffline(
                dir,
                `${dir}/os`,
            );

            expect(text).toContain('::warning::');
            expect(code).toBe(0);
            expect(outputs).toBe('');
            expect(await Bun.file(`${dir}/os/root.tgz`).text()).toBe('old');
            expect(await Bun.file(`${dir}/os/sysroot/libc.so`).text()).toBe(
                'old',
            );
        });
    });

    test('without them it is an error', async () => {
        await inTempDir(async (dir) => {
            const { code, text }: OfflineRun = await runOffline(
                dir,
                `${dir}/os`,
            );

            expect(code).not.toBe(0);
            expect(text).toContain('aria2c');
        });
    });
});

describe('SD card image of FreeBSD', () => {
    test('the UFS partition counts from its slice', async () => {
        expect(await ufsPartition(getDisk({}))).toEqual([11 * 512, 100 * 512]);
    });

    test('an image of another layout is an error', async () => {
        for (const [disk, message] of [
            [getDisk({ slice: 0x83 }), 'no FreeBSD slice'],
            [getDisk({ magic: 1 }), 'no BSD label'],
            [getDisk({ type: 1 }), 'no UFS partition'],
        ] as const)
            await expect(ufsPartition(disk)).rejects.toThrow(message);
    });
});
