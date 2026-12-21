import { output } from '../../common/output.ts';

/** The path of a library file of the toolchain. */
export async function findFile(gcc: string, name: string): Promise<string> {
    const path: string = (
        await output([gcc, `-print-file-name=${name}`])
    ).trim();

    if (!path.startsWith('/')) throw new Error(`${gcc} has no ${name}`);
    return path;
}
