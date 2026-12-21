import { describe, expect, test } from 'bun:test';
// node:fs: Bun has no API to read or make symbolic links.
import { readlink } from 'node:fs/promises';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { fixLibs } from './fix-libs.ts';
import { getNewest } from './get-newest.ts';
import { writeSysroot } from './testing/write-sysroot.ts';

describe('sysroot libraries', () => {
    test('the newest version wins, number by number', () => {
        expect([
            ...getNewest(['libc.so.9.2', 'libc.so.10.0', 'libc.a', 'libm.so']),
        ]).toEqual([['libc', 'libc.so.10.0']]);
    });

    test('links are added where none works, working ones stay', async () => {
        await inTempDir(async (root) => {
            const read: (f: string) => Promise<string> = (f: string) =>
                Bun.file(`${root}/usr/lib/${f}`).text();

            await writeSysroot(root);
            expect((await fixLibs(root)).length).toBe(2);
            expect(await readlink(`${root}/usr/lib/libssl.so`)).toBe(
                'libssl.so.1.1',
            );
            expect(await read('libbrandnew-test.so')).toBe(
                'lib/libbrandnew-test.so.8',
            );
            expect(await read('libz.so')).toBe('usr/lib/libz.so');
            expect(await fixLibs(root)).toEqual([]);
        });
    });
});
