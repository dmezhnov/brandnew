import { expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { replaceLibs } from './replace-libs.ts';
import { unpackLibs } from './unpack-libs.ts';

test('the libraries of min take the place of the newer ones, other files stay', async () => {
    const libs: string[] = ['libc.so.7', 'libthr.so.3'];

    await inTempDir(async (dir) => {
        for (const lib of [...libs, 'libm.so.5']) {
            await Bun.write(`${dir}/base/lib/${lib}`, 'old');
            await Bun.write(`${dir}/sysroot/lib/${lib}`, 'new');
        }

        await Bun.write(`${dir}/base/lib/geom/geom_x.so`, 'old');
        await Bun.write(`${dir}/base/usr/lib/libz.so.6`, 'old');
        await Bun.write(`${dir}/kernel/boot/kernel/kernel`, 'old');
        await Bun.$`chmod a-w ${dir}/sysroot/lib/libc.so.7`.quiet();

        for (const set of ['kernel', 'base']) {
            await Bun.$`tar -cJf ${dir}/${set}.txz -C ${dir}/${set} .`.quiet();
            await Bun.$`mkdir -p ${dir}/unpacked`.quiet();
            await unpackLibs(`${dir}/${set}.txz`, `${dir}/unpacked`);
        }

        const unpacked: string[] = [
            ...new Bun.Glob('**/*').scanSync(`${dir}/unpacked`),
        ];

        expect(unpacked.toSorted()).toEqual([
            'lib/libc.so.7',
            'lib/libm.so.5',
            'lib/libthr.so.3',
        ]);
        await replaceLibs(`${dir}/unpacked`, `${dir}/sysroot`, libs);

        const texts: string[] = await Promise.all(
            [...libs, 'libm.so.5'].map((lib) =>
                Bun.file(`${dir}/sysroot/lib/${lib}`).text(),
            ),
        );

        expect(texts).toEqual(['old', 'old', 'new']);
    });
});

test('a library that min or the sysroot lacks and a broken set are errors', async () => {
    await inTempDir(async (dir) => {
        await Bun.write(`${dir}/sysroot/lib/libc.so.7`, 'new');
        await expect(
            replaceLibs(dir, `${dir}/sysroot`, ['libc.so.7']),
        ).rejects.toThrow(`${dir}/lib/libc.so.7 does not exist`);
        await Bun.write(`${dir}/lib/libthr.so.3`, 'old');
        await expect(
            replaceLibs(dir, `${dir}/sysroot`, ['libthr.so.3']),
        ).rejects.toThrow('sysroot/lib/libthr.so.3 does not exist');
        await Bun.write(`${dir}/set`, 'no archive');
        await expect(unpackLibs(`${dir}/set`, dir)).rejects.toThrow('failed');
    });
});
