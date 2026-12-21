import { dropDirs } from './drop-dirs.ts';

/**
 * Makes the toolchain in a directory work outside its image; returns the path of the
 * linker: a script, for ld needs libraries of its own that only the image finds, and
 * rustc asks for its lld, which cannot link powerpc64.
 */
export async function setUpLinker(
    triple: string,
    dir: string,
): Promise<string> {
    const scripts: string = '*/lib/{libc,libpthread}.so';
    const linker: string = `${dir}/${triple}-linker`;

    for await (const f of new Bun.Glob(scripts).scan({
        cwd: dir,
        absolute: true,
    })) {
        const text: string = await Bun.file(f).text();

        if (text.startsWith('/* GNU ld script'))
            await Bun.write(f, dropDirs(text));
    }

    await Bun.write(
        linker,
        `#!/bin/sh\nLD_LIBRARY_PATH='${dir}/lib/x86_64-linux-gnu' exec '${dir}/bin/${triple}-gcc' "$@" -fuse-ld=bfd\n`,
    );
    await Bun.$`chmod +x ${linker}`.quiet();
    return linker;
}
