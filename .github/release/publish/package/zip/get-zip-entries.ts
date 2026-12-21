import type { ZipEntry } from './zip-entry.ts';

/** The directory itself, then its files by name. */
export async function getZipEntries(
    root: string,
    dir: string,
): Promise<ZipEntry[]> {
    const names: string[] = await Array.fromAsync(
        new Bun.Glob('*').scan(`${root}/${dir}`),
    );
    const entries: ZipEntry[] = [
        { name: `${dir}/`, data: new Uint8Array(), mode: 0o40755 },
    ];

    for (const n of names.sort()) {
        const file: Bun.BunFile = Bun.file(`${root}/${dir}/${n}`);

        entries.push({
            name: `${dir}/${n}`,
            data: new Uint8Array(await file.arrayBuffer()),
            mode: 0o100000 | ((await file.stat()).mode & 0o777),
        });
    }

    return entries;
}
