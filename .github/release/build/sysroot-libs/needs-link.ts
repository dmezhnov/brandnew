import { works } from './works.ts';

/** Whether the library has no working lib<x>.so, but its versioned file works. */
export async function needsLink(
    sysroot: string,
    name: string,
    file: string,
): Promise<boolean> {
    return (
        !(await works(`${sysroot}/usr/lib/${name}.so`)) &&
        (await works(`${sysroot}/${file}`))
    );
}
