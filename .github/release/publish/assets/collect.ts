import { copyArchive } from './copy-archive.ts';
import { writeSums } from './write-sums.ts';

/**
 * Copies the archives of the triples into outDir and writes SHA256SUMS; returns the file
 * names.
 */
export async function collect(
    version: string,
    triples: string[],
    distDir: string,
    outDir: string,
): Promise<string[]> {
    if (!triples.length) throw new Error('the publish list is empty');

    const files: string[] = [];

    for (const t of triples)
        files.push(await copyArchive(t, version, distDir, outDir));

    files.sort();
    await writeSums(files, outDir);
    return [...files, 'SHA256SUMS'];
}
