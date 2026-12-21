// Makes the shared libraries of a target's sysroot visible to a linker on Linux.
// Usage: bun .github/release/build/sysroot-libs/sysroot-libs.bun.ts <sysroot>
// A linker finds -lc as libc.so. OpenBSD ships only libc.so.<major>.<minor>, which its
// own linker knows to look for, and DragonFly's libc.so points to /lib/libc.so.8, which
// exists on DragonFly only. The linker then silently takes libc.a, and the program
// aborts or fails to load on the target. This adds usr/lib/lib<x>.so for every library
// that has a versioned file in lib or usr/lib but no working lib<x>.so.

import { fixLibs } from './fix-libs.ts';
import { works } from './works.ts';

/** Adds the missing links to the sysroot named on the command line. */
async function main(): Promise<void> {
    const [sysroot]: string[] = Bun.argv.slice(2);

    if (!sysroot) throw new Error('usage: sysroot-libs.bun.ts <sysroot>');

    if (!(await works(`${sysroot}/usr/lib`))) {
        console.log(`${sysroot} has no usr/lib; nothing to do`);
    } else {
        const added: string[] = await fixLibs(sysroot);

        console.log(added.join('\n') || 'every library is fine');
    }
}

if (import.meta.main) await main();
