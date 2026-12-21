import { mount } from './mount.ts';
import { output } from './output.ts';
import { waitForFile } from './wait-for-file.ts';

/**
 * Mounts a file system image under dir with a FUSE driver (<driver> <image> <dir>)
 * and calls use with the mount point, once the file `expected` is there.
 */
export async function mounted(
    driver: string,
    image: string,
    dir: string,
    expected: string,
    use: (root: string) => Promise<void>,
): Promise<void> {
    const root: string = `${dir}/mnt`;
    const log: string = `${dir}/driver.log`;

    await output(['mkdir', root]);
    await mount([driver, image, root], log);

    try {
        await waitForFile(root, expected, log);
        await use(root);
    } finally {
        await output(['fusermount3', '-u', root]);
    }
}
