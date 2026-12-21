import { dist } from './dist.ts';

/** Writes stand-in archives with these names into the dist directory. */
export async function writeArchives(...files: string[]): Promise<void> {
    for (const f of files) await Bun.write(`${dist}/${f}`, `archive ${f}`);
}
