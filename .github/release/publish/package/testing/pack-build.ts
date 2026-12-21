import { pack } from '../pack.ts';
import { docs } from './docs.ts';
import { tmp } from './tmp.ts';

/** Packs a build that produced these files; returns the path of the archive. */
export async function packBuild(
    triple: string,
    files: string[],
    version = '0.1.0',
): Promise<string> {
    const bin: string = `${tmp}/bin`;

    for (const f of files) await Bun.write(`${bin}/${f}`, `binary ${f}`);
    return await pack(triple, version, bin, tmp, docs);
}
