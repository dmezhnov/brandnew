// node:fs: Bun has no API for symbolic links and directory listings of them.
import { readdir } from 'node:fs/promises';
import { addLink } from './add-link.ts';
import { DIRS } from './dirs.ts';
import { getNewest } from './get-newest.ts';
import { needsLink } from './needs-link.ts';
import { works } from './works.ts';

/** Adds the missing links; returns "<link> -> <target>" of each. */
export async function fixLibs(sysroot: string): Promise<string[]> {
    const added: string[] = [];

    for (const dir of DIRS) {
        if (!(await works(`${sysroot}/${dir}`))) continue;

        const newest: Map<string, string> = getNewest(
            await readdir(`${sysroot}/${dir}`),
        );

        for (const [name, file] of newest)
            if (await needsLink(sysroot, name, `${dir}/${file}`))
                added.push(await addLink(sysroot, name, dir, file));
    }

    return added;
}
