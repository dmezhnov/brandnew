import { getArchiveName } from '../package/get-archive-name.ts';

/**
 * Copies the archive of one target into outDir; returns its file name. A missing one is an
 * error.
 */
export async function copyArchive(
    triple: string,
    version: string,
    distDir: string,
    outDir: string,
): Promise<string> {
    const { file }: { dir: string; file: string } = getArchiveName(
        triple,
        version,
    );
    const src: Bun.BunFile = Bun.file(`${distDir}/${file}`);

    if (!(await src.exists()))
        throw new Error(
            `${triple}: archive ${file} is missing from ${distDir}`,
        );

    await Bun.write(`${outDir}/${file}`, src);
    return file;
}
