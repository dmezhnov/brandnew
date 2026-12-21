import { run } from '../../../../scripts/common/run.ts';

/**
 * Extracts a directory of an ext4 image into to; does nothing when the image has no such
 * directory.
 */
export async function dumpDir(
    img: string,
    dir: string,
    to: string,
): Promise<void> {
    // debugfs exits 0 on most errors: a missing directory (no /lib64 in 32-bit
    // images) shows only as no output, and entries() then skips it.
    const stat: string = await run(
        Bun.$`debugfs -R ${`stat ${dir}`} ${img}`,
        'debugfs',
    );

    if (stat.includes('Type: directory'))
        await run(
            Bun.$`debugfs -R ${`rdump ${dir} ${to}`} ${img}`,
            `debugfs rdump ${dir}`,
        );
}
