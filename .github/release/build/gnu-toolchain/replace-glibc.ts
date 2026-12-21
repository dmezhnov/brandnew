import { output } from '../../common/output.ts';

/**
 * Puts the libraries of root, where the packages of min_libs lie, in place of those of the
 * same names in the toolchain in dir: linked with a newer glibc, a program may ask for its
 * newer functions, even for one that Rust uses only where it exists.
 */
export async function replaceGlibc(root: string, dir: string): Promise<void> {
    const links: { onlyFiles: boolean } = { onlyFiles: false };
    const [libc]: IterableIterator<string> = new Bun.Glob(
        '*/lib/libc.so.6',
    ).scanSync({
        cwd: dir,
        ...links,
    });

    if (!libc) throw new Error(`${dir} has no libc.so.6`);

    const to: string = `${dir}/${libc.slice(0, -'/libc.so.6'.length)}`;
    const names: string[] = [];

    for (const path of new Bun.Glob('lib/*/*.so.*').scanSync({
        cwd: root,
        ...links,
    })) {
        const name: string = path.split('/').pop() ?? '';

        if (await Bun.file(`${to}/${name}`).exists()) {
            await output([
                'cp',
                '-L',
                '--remove-destination',
                `${root}/${path}`,
                `${to}/${name}`,
            ]);
            names.push(name);
        }
    }

    if (!names.includes('libc.so.6'))
        throw new Error(`${root} has no libc.so.6`);
}
