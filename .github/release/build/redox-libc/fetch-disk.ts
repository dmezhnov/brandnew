import { download } from '../../common/download.ts';
import { output } from '../../common/output.ts';

/** Downloads the disk image and returns the path of its unpacked form. */
export async function fetchDisk(
    url: string,
    sha256: string,
    dir: string,
): Promise<string> {
    const packed: string = `${dir}/disk.qcow2`;
    const disk: string = `${dir}/disk.img`;

    await Bun.write(`${packed}.zst`, await download(url, 'sha256', sha256));
    await output(['zstd', '-dqf', `${packed}.zst`, '-o', packed]);
    await output(['qemu-img', 'convert', '-O', 'raw', packed, disk]);
    return disk;
}
