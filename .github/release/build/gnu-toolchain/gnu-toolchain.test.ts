import { expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { replaceGlibc } from './replace-glibc.ts';
import { setUpLinker } from './set-up-linker.ts';
import { script } from './testing/script.ts';

test('the linker runs with its libraries, the linker scripts name no directory', async () => {
    await inTempDir(async (dir) => {
        const lib: string = `${dir}/ppc-linux-gnu/lib`;

        await Bun.write(
            `${dir}/bin/ppc-gcc`,
            '#!/bin/sh\necho "$LD_LIBRARY_PATH|$2 $3"\n',
        );
        await Bun.$`chmod +x ${dir}/bin/ppc-gcc`.quiet();
        await Bun.write(
            `${lib}/libc.so`,
            `${script}GROUP ( /usr/ppc/lib/libc.so.6 /usr/ppc/lib/libc_nonshared.a  AS_NEEDED ( /usr/ppc/lib/ld.so.1 ) )\n`,
        );
        await Bun.write(`${lib}/libpthread.so`, '\x7fELF /a/b ');

        const linker: string = await setUpLinker('ppc', dir);

        expect(await Bun.$`${linker} -o ${'a b'}`.text()).toBe(
            `${dir}/lib/x86_64-linux-gnu|a b -fuse-ld=bfd\n`,
        );
        expect(await Bun.file(`${lib}/libc.so`).text()).toBe(
            `${script}GROUP ( libc.so.6 libc_nonshared.a  AS_NEEDED ( ld.so.1 ) )\n`,
        );
        expect(await Bun.file(`${lib}/libpthread.so`).text()).toBe(
            '\x7fELF /a/b ',
        );
    });
});

test('the glibc of min takes the place of the newer one, other files stay', async () => {
    await inTempDir(async (dir) => {
        const [old, lib]: [string, string] = [
            `${dir}/old/lib/ppc-linux`,
            `${dir}/tc/ppc/lib`,
        ];

        await Bun.write(`${lib}/libc-2.27.so`, 'new');
        await Bun.$`ln -s libc-2.27.so ${lib}/libc.so.6`;
        await Bun.write(`${lib}/libc.so`, 'script');
        await expect(replaceGlibc(`${dir}/old`, `${dir}/tc`)).rejects.toThrow();

        await Bun.write(`${old}/libc-2.23.so`, 'old');
        await Bun.$`ln -s libc-2.23.so ${old}/libc.so.6`;
        await Bun.write(`${old}/libnew.so.1`, 'not in the toolchain');
        await replaceGlibc(`${dir}/old`, `${dir}/tc`);

        expect(await Bun.file(`${lib}/libc.so.6`).text()).toBe('old');
        expect(await Bun.file(`${lib}/libc.so`).text()).toBe('script');
        expect(await Bun.file(`${lib}/libnew.so.1`).exists()).toBe(false);
    });
});
