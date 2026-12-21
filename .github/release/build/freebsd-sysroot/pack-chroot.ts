import { DEBUG } from './debug.ts';
import { pack } from './pack.ts';

/** Packs what a program needs to run in a chroot: sh, uname and the shared libraries. */
export async function packChroot(root: string, archive: string): Promise<void> {
    await pack(
        root,
        archive,
        ['*.a', '*.o', './usr/lib/clang', DEBUG],
        ['./bin/sh', './lib', './libexec', './usr/bin/uname', './usr/lib'],
    );
}
