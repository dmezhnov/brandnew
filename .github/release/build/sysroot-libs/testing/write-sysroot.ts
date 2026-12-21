// node:fs: Bun has no API to read or make symbolic links.
import { symlink } from 'node:fs/promises';

/** Writes the libraries of three systems, each file with its own path in it. */
export async function writeSysroot(root: string): Promise<void> {
    for (const f of [
        'usr/lib/libssl.so.1.1', // OpenBSD: no libssl.so at all
        'lib/libbrandnew-test.so.8', // DragonFly: a link that dangles on Linux
        'usr/lib/libz.so.3',
        'usr/lib/libz.so', // FreeBSD: a linker script
    ])
        await Bun.write(`${root}/${f}`, f);

    await symlink(
        '/lib/libbrandnew-test.so.8',
        `${root}/usr/lib/libbrandnew-test.so`,
    );
}
