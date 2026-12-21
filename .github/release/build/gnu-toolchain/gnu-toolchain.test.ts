import { expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { setUpLinker } from './set-up-linker.ts';
import { script } from './testing/script.ts';

test('the linker runs with its libraries, the linker scripts name no directory', async () => {
    await inTempDir(async (dir) => {
        const lib = `${dir}/ppc-linux-gnu/lib`;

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

        const linker = await setUpLinker('ppc', dir);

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
