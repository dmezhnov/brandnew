// node:fs: Bun has no API for symbolic links and directory listings of them.
import { rm, symlink } from 'node:fs/promises';

/** Makes usr/lib/<name>.so a link to the library file in dir; returns "<link> -> <target>". */
export async function addLink(
    sysroot: string,
    name: string,
    dir: string,
    file: string,
): Promise<string> {
    const link: string = `usr/lib/${name}.so`;
    const target: string = dir === 'lib' ? `../../lib/${file}` : file;

    await rm(`${sysroot}/${link}`, { force: true }); // a dangling link
    await symlink(target, `${sysroot}/${link}`);
    return `${link} -> ${target}`;
}
