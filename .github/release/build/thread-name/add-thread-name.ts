// node:fs: Bun has no API that looks at a symbolic link and not at its target.
import { rm } from 'node:fs/promises';
import { run } from '../../../../scripts/common/run.ts';
import { THREAD_NAME_LIB } from './thread-name-lib.ts';

/**
 * Puts pthread_setname_np into the sysroot as a static library that -lpthread also names,
 * before the system's own one.
 */
export async function addThreadName(
    linker: string,
    sysroot: string,
): Promise<void> {
    const dir: string = `${sysroot}/usr/lib`;
    const object: string = `${dir}/brandnew-thread-name.o`;

    if (!(await Bun.file(`${dir}/libthr.so`).exists()))
        throw new Error(`${dir} has no libthr.so`);

    await run(
        Bun.$`${linker} -O2 -fPIC -fno-ident -c ${import.meta.dir}/thread-name.c -o ${object}`,
        linker,
    );
    await run(Bun.$`ar rcs ${dir}/${THREAD_NAME_LIB} ${object}`, 'ar');
    await rm(object);
    // Otherwise the write goes through the link into libthr.so.
    await rm(`${dir}/libpthread.so`, { force: true });
    await Bun.write(
        `${dir}/libpthread.so`,
        `INPUT(${THREAD_NAME_LIB} libthr.so)\n`,
    );
}
