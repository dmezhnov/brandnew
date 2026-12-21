import { run } from '../../../../scripts/common/run.ts';

/**
 * Puts the libraries of dir in place of those of the same names in the sysroot: linked with a
 * newer C library, a program asks for its newer functions, even for one that Rust uses only
 * where it exists.
 */
export async function replaceLibs(
    dir: string,
    sysroot: string,
    libs: string[],
): Promise<void> {
    for (const lib of libs) {
        const [from, to]: [string, string] = [
            `${dir}/lib/${lib}`,
            `${sysroot}/lib/${lib}`,
        ];

        for (const file of [from, to])
            if (!(await Bun.file(file).exists()))
                throw new Error(`${file} does not exist`);

        await run(Bun.$`cp --remove-destination ${from} ${to}`, `cp ${lib}`);
    }
}
