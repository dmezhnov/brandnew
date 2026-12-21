import { output } from '../../common/output.ts';

/** Downloads and unpacks the disk image; returns its path. */
export async function fetchDisk(
    url: string,
    sha512: string,
    dir: string,
): Promise<string> {
    await output([
        'aria2c',
        '--quiet',
        '--split=4',
        '--max-connection-per-server=4',
        '--connect-timeout=15',
        '--max-tries=20',
        '--retry-wait=5',
        `--checksum=sha-512=${sha512}`,
        `--dir=${dir}`,
        '--out=disk.img.xz',
        url,
    ]);
    await output(['xz', '-d', `${dir}/disk.img.xz`]);
    return `${dir}/disk.img`;
}
