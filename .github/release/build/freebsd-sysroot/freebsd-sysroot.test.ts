import { describe, expect, test } from 'bun:test';
import { getDisk } from './testing/get-disk.ts';
import { ufsPartition } from './ufs-partition.ts';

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
