import type { Stats } from 'node:fs';

/** Whether the directory target/release exists. */
export async function hasReleaseBuild(): Promise<boolean> {
    const stat: Promise<Stats> = Bun.file('target/release').stat();

    return (await stat.catch(() => null))?.isDirectory() ?? false;
}
