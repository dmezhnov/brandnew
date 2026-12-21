import { hasReleaseBuild } from './has-release-build.ts';
import { tmp } from './tmp.ts';

/**
 * Copies a freshly linked new into tmp: an earlier run of the cleaner may have patched
 * target/release/new.
 */
export async function buildFresh(): Promise<string> {
    // target/release/new is a hard link to build/<crate>/<hash>/out/new: remove every copy.
    // A fresh checkout (CI) has no target/release yet: nothing to remove.
    if (await hasReleaseBuild())
        for await (const f of new Bun.Glob('**/{new,new-*}').scan(
            'target/release',
        ))
            await Bun.$`rm -f target/release/${f}`.quiet();

    await Bun.$`mise run build`.quiet();

    const exe = `${tmp}/new`;

    await Bun.write(exe, Bun.file('target/release/new'));
    await Bun.$`chmod +x ${exe}`.quiet();
    return exe;
}
