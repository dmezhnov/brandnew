import { run } from '../../../../scripts/common/run.ts';

/** Unpacks the directory lib of a set (.tar.xz) into dir; a set may have none, as a kernel. */
export async function unpackLibs(set: string, dir: string): Promise<void> {
    await run(
        Bun.$`tar -xJf ${set} -C ${dir} --exclude ${'./[!l]*'} --exclude ${'./lib/*/*'}`,
        `tar ${set}`,
    );
}
