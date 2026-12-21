// node:fs/promises: Bun has no lstat; a symlink must be listed as itself, not its target.
import { lstat } from 'node:fs/promises';
import { DIRS } from './dirs.ts';
import { getNames } from './get-names.ts';

/**
 * Entries (files and symlinks, not directories) of <root><dir> for each of DIRS,
 * as "<dir>/<name>"; a directory that does not exist adds nothing.
 */
export async function entries(root: string): Promise<string[]> {
    const out: string[] = [];

    for (const dir of DIRS)
        for (const name of await getNames(`${root}${dir}`))
            if (!(await lstat(`${root}${dir}/${name}`)).isDirectory())
                out.push(`${dir}/${name}`);

    return out.sort();
}
