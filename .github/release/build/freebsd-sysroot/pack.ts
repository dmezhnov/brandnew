import { output } from '../../common/output.ts';

/** Packs parts of the mounted system into an archive. */
export async function pack(
    root: string,
    archive: string,
    exclude: string[],
    parts: string[],
): Promise<void> {
    await output([
        'tar',
        '-C',
        root,
        ...exclude.map((e) => `--exclude=${e}`),
        archive.endsWith('.tgz') ? '-czf' : '-cf',
        archive,
        ...parts,
    ]);
}
