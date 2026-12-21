// Takes the libraries of a FreeBSD system from its SD card image.
// Usage: bun .github/release/build/freebsd-sysroot/freebsd-sysroot.bun.ts <image-url> <sha512> <out>
//   <image-url>    a FreeBSD-<release>-arm-<board>.img.xz
//   <out>/sysroot  what the linker needs: libraries and startup files
//   <out>/root.tgz what a program needs to run in a chroot (vm-tests.bun.ts)
// 32-bit ARM has no toolchain image and no base.txz. One armv6 image serves armv7
// too: an armv7 CPU runs armv6 libraries.
// Needs aria2c (the archive is slow: several connections, resumed), xz, fuse-ufs and
// fusermount3 on PATH.

import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { mounted } from '../../common/mounted.ts';
import { output } from '../../common/output.ts';
import { extractUfs } from './extract-ufs.ts';
import { fetchDisk } from './fetch-disk.ts';
import { packChroot } from './pack-chroot.ts';
import { packSysroot } from './pack-sysroot.ts';

/** Downloads the image and writes the sysroot and the chroot archive. */
async function main(): Promise<void> {
    const [url, sha512, out]: string[] = Bun.argv.slice(2);

    if (!url || !sha512 || !out)
        throw new Error(
            'usage: freebsd-sysroot.bun.ts <image-url> <sha512> <out>',
        );

    await inTempDir(async (dir) => {
        const ufs: string = `${dir}/ufs.img`;
        const sysroot: string = `${dir}/sysroot.tar`;

        await extractUfs(await fetchDisk(url, sha512, dir), ufs);
        await output(['mkdir', '-p', `${out}/sysroot`]);
        await mounted('fuse-ufs', ufs, dir, 'lib/libc.so.7', async (root) => {
            await packSysroot(root, sysroot);
            await packChroot(root, `${out}/root.tgz`);
        });
        await output(['tar', '-C', `${out}/sysroot`, '-xf', sysroot]);
    });
    console.log(`${out}: libraries of ${url}`);
}

if (import.meta.main) await main();
