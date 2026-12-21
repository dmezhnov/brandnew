import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { unpackDeb } from '../../common/unpack-deb.ts';
import { checkGlibc } from './check-glibc.ts';
import { linkLib } from './link-lib.ts';
import { getDeb } from './testing/get-deb.ts';
import { LIBC } from './testing/libc.ts';

describe('old glibc', () => {
    test('unpacks a package and accepts the glibc of min', async () => {
        await inTempDir(async (root) => {
            await unpackDeb(await getDeb(LIBC, '2.17'), root);

            expect(await Bun.file(`${root}/${LIBC}`).exists()).toBe(true);
            await checkGlibc(root, 'glibc 2.17');
        });
    });

    test('a root with a newer glibc, two of them or none is an error', async () => {
        await inTempDir(async (root) => {
            await expect(checkGlibc(root, 'glibc 2.17')).rejects.toThrow(
                'holds no glibc',
            );

            await unpackDeb(await getDeb(LIBC, '2.23'), root);
            await expect(checkGlibc(root, 'glibc 2.17')).rejects.toThrow(
                'holds glibc 2.23, expected glibc 2.17',
            );

            await unpackDeb(await getDeb('lib64/libc.so.6', '2.17'), root);
            await expect(checkGlibc(root, 'glibc 2.17')).rejects.toThrow(
                'expected glibc 2.17',
            );
        });
    });

    test('/lib leads to /usr/lib only where no package has it', async () => {
        await inTempDir(async (root) => {
            await Bun.write(`${root}/new/usr/lib/ld.so`, 'new');
            await Bun.write(`${root}/old/lib/ld.so`, 'old');

            for (const name of ['new', 'old']) {
                await linkLib(`${root}/${name}`);
                expect(await Bun.file(`${root}/${name}/lib/ld.so`).text()).toBe(
                    name,
                );
            }
        });
    });

    test('a file that is no package is an error', async () => {
        await inTempDir(async (root) => {
            await expect(unpackDeb(new ArrayBuffer(9), root)).rejects.toThrow(
                'ar x failed',
            );
        });
    });
});
