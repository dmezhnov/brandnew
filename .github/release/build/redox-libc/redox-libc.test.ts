import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { fixMutexes } from './fix-mutexes.ts';
import { getPartition } from './get-partition.ts';
import { areMutexesZero } from './testing/are-mutexes-zero.ts';
import { getDisk } from './testing/get-disk.ts';
import { makeLibrary } from './testing/make-library.ts';

describe('Redox image', () => {
    test('a partition is found by its name; its last sector is included', () => {
        const d: ArrayBuffer = getDisk([
            ['EFI', 2048, 4095],
            ['REDOX', 4096, 4099],
        ]);

        expect(getPartition(d, 'REDOX')).toEqual([4096 * 512, 4100 * 512]);
    });

    test('a missing partition or table is an error', () => {
        expect(() => getPartition(getDisk([['EFI', 1, 2]]), 'REDOX')).toThrow(
            'no partition REDOX',
        );
        expect(() => getPartition(new ArrayBuffer(8192), 'REDOX')).toThrow(
            'no GPT',
        );
    });
});

describe('mutexes of libgcc', () => {
    test('a program sees both as 12 zero bytes', async () => {
        await inTempDir(async (dir) => {
            const lib: string = await makeLibrary(dir, '-1');

            await fixMutexes('ar', 'objcopy', lib);
            expect(await areMutexesZero(dir, lib)).toBe(true);
        });
    });

    test('another initial value is an error and the library is kept', async () => {
        await inTempDir(async (dir) => {
            const lib: string = await makeLibrary(dir, '7');
            const before: Uint8Array<ArrayBuffer> = await Bun.file(lib).bytes();

            await expect(fixMutexes('ar', 'objcopy', lib)).rejects.toThrow(
                'not one old mutex',
            );
            expect(await Bun.file(lib).bytes()).toEqual(before);
        });
    });
});
