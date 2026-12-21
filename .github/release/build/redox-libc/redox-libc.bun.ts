// Replaces the C library of a Redox toolchain with the one of a Redox release.
// Usage: bun .github/release/build/redox-libc/redox-libc.bun.ts <gcc> <image-url> <sha256>
//   <gcc>        <triple>-gcc of the toolchain; ar and objcopy are taken from beside it
//   <image-url>  a disk image of the release, .qcow2.zst
// The toolchain image holds a relibc of 2022, whose system calls the released kernel
// no longer has. The release itself ships the static relibc its programs are made with.
// libgcc is of the same age: its mutexes start as -1, the old "unlocked", which the
// new relibc reads as locked, so every program would hang before main.
// Needs redoxfs (reads the image over FUSE), fusermount3, zstd and qemu-img on PATH.

import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { mounted } from '../../common/mounted.ts';
import { extractRedox } from './extract-redox.ts';
import { fetchDisk } from './fetch-disk.ts';
import { findFile } from './find-file.ts';
import { fixMutexes } from './fix-mutexes.ts';
import { replaceLibc } from './replace-libc.ts';

/** Downloads the release and puts its C library into the toolchain. */
async function main(): Promise<void> {
    const [gcc, url, sha256]: string[] = Bun.argv.slice(2);

    if (!gcc || !url || !sha256)
        throw new Error('usage: redox-libc.bun.ts <gcc> <image-url> <sha256>');

    const getTool: (name: string) => string = (name: string) =>
        gcc.replace(/gcc$/, name);
    const lib: string = (await findFile(gcc, 'libc.a')).replace(
        /\/libc\.a$/,
        '',
    );

    await inTempDir(async (dir) => {
        const fs: string = `${dir}/fs.img`;

        await extractRedox(await fetchDisk(url, sha256, dir), fs);
        await mounted('redoxfs', fs, dir, 'usr/lib/libc.a', (root) =>
            replaceLibc(root, lib),
        );
    });
    await fixMutexes(
        getTool('ar'),
        getTool('objcopy'),
        await findFile(gcc, 'libgcc_eh.a'),
    );
    console.log(`${lib}: C library of ${url}`);
}

if (import.meta.main) await main();
