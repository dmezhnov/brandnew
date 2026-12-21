import { inTempDir } from '../../../../../scripts/common/in-temp-dir.ts';

/** A Debian package with one file, whose C library says that it is of the version. */
export async function getDeb(
    path: string,
    version: string,
): Promise<ArrayBuffer> {
    return await inTempDir(async (dir) => {
        await Bun.write(
            `${dir}/files/${path}`,
            `\0GNU C Library stable release version ${version}, by\0`,
        );
        await Bun.write(`${dir}/debian-binary`, '2.0\n');
        await Bun.$`tar -cJf data.tar.xz -C files .`.cwd(dir).quiet();
        await Bun.$`ar rc x.deb debian-binary data.tar.xz`.cwd(dir).quiet();
        return await Bun.file(`${dir}/x.deb`).arrayBuffer();
    });
}
