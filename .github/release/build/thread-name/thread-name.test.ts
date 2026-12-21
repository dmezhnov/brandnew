import { describe, expect, test } from 'bun:test';
// node:fs: Bun has no API to make symbolic links.
import { symlink } from 'node:fs/promises';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { writeProgram } from '../../test/vm-tests/testing/write-program.ts';
import { addThreadName } from './add-thread-name.ts';
import { writeCompiler } from './testing/write-compiler.ts';

describe('pthread_setname_np for old FreeBSD', () => {
    test('-lpthread names the static library first, the system one stays', async () => {
        await inTempDir(async (root) => {
            const dir: string = `${root}/usr/lib`;

            await Bun.write(`${dir}/libthr.so`, 'system');
            await symlink('libthr.so', `${dir}/libpthread.so`);
            await writeCompiler(`${root}/cc`);
            await addThreadName(`${root}/cc`, root);

            expect(await Bun.file(`${dir}/libthr.so`).text()).toBe('system');
            expect(await Bun.file(`${dir}/libpthread.so`).text()).toBe(
                'INPUT(libbrandnew-thread-name.a libthr.so)\n',
            );
            expect(
                (
                    await Bun.$`ar t ${dir}/libbrandnew-thread-name.a`.text()
                ).trim(),
            ).toBe('brandnew-thread-name.o');
        });
    });

    test('a sysroot without libthr and a failing compiler are errors', async () => {
        await inTempDir(async (root) => {
            await writeProgram(`${root}/cc`, 'echo broken >&2; exit 3');
            await expect(addThreadName(`${root}/cc`, root)).rejects.toThrow(
                'has no libthr.so',
            );
            await Bun.write(`${root}/usr/lib/libthr.so`, '');
            await expect(addThreadName(`${root}/cc`, root)).rejects.toThrow(
                'failed (exit 3): broken',
            );
        });
    });
});
