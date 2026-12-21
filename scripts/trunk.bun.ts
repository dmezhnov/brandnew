// Runs trunk: bun scripts/trunk.bun.ts <trunk arguments>.
// The launcher's own shebang asks for node, which this project does not install, so
// the launcher runs under the Bun that runs this script. Its path inside the package is
// the same whichever npm installer mise uses; the bin/ entry is not (a link or a sh shim).

import { installDir } from './trunk/install-dir.ts';
import { LAUNCHER } from './trunk/launcher.ts';

/** Passes the arguments to trunk; returns its exit code. */
async function main(): Promise<number> {
    const launcher: string = `${await installDir()}/${LAUNCHER}`;

    if (!(await Bun.file(launcher).exists()))
        throw new Error(`no trunk launcher at ${launcher}; run mise install`);

    const trunk: Bun.Subprocess<'inherit', 'inherit', 'inherit'> = Bun.spawn(
        [process.execPath, launcher, ...Bun.argv.slice(2)],
        {
            stdio: ['inherit', 'inherit', 'inherit'],
        },
    );

    return await trunk.exited;
}

if (import.meta.main) process.exit(await main());
