import { hasReleaseBuild } from './has-release-build.ts';
import { tmp } from './tmp.ts';

/**
 * Copies a freshly linked command into tmp: an earlier run of the cleaner may have
 * patched the one in target/release.
 */
export async function buildFresh(name: string): Promise<string> {
    // target/release/<name> is a hard link to build/<crate>/<hash>/out/<name>: remove every copy.
    // A fresh checkout (CI) has no target/release yet: nothing to remove.
    if (await hasReleaseBuild())
        for await (const f of new Bun.Glob(`**/{${name},${name}-*}`).scan(
            'target/release',
        ))
            await Bun.$`rm -f target/release/${f}`.quiet();

    await Bun.$`mise run build`.quiet();

    const exe: string = `${tmp}/${name}`;

    await Bun.write(exe, Bun.file(`target/release/${name}`));
    await Bun.$`chmod +x ${exe}`.quiet();
    return exe;
}
