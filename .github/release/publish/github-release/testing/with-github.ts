import { inTempDir } from '../../../../../scripts/common/in-temp-dir.ts';
import type { Github } from './github.ts';
import type { Run } from './run.ts';

/**
 * Calls use with a function that runs a script of the folder with a fake gh, and one that
 * reads what the fake GitHub holds. The directory has notes and two files to release.
 */
export async function withGithub(
    before: Github,
    use: (run: Run, read: () => Promise<Github>, dir: string) => Promise<void>,
): Promise<void> {
    await inTempDir(async (dir) => {
        const state: string = `${dir}/github.json`;
        const gh: string = `#!/bin/sh\nexec "${process.execPath}" "${import.meta.dir}/gh.bun.ts" "$@"\n`;

        await Bun.write(state, JSON.stringify(before));
        await Bun.write(`${dir}/bin/gh`, gh);
        await Bun.$`chmod +x ${dir}/bin/gh`.quiet();
        await Bun.write(`${dir}/notes.md`, 'new notes');
        await Bun.write(`${dir}/assets/b.zip`, 'b');
        await Bun.write(`${dir}/assets/a.tar.gz`, 'a');

        const env: Record<string, string | undefined> = {
            ...Bun.env,
            PATH: `${dir}/bin:${Bun.env.PATH}`,
            FAKE_GITHUB: state,
        };
        const run: Run = (script, ...args) =>
            Bun.spawnSync(
                [process.execPath, `${import.meta.dir}/../${script}`, ...args],
                { env, stdout: 'pipe', stderr: 'pipe' },
            ).exitCode;

        await use(
            run,
            async () => (await Bun.file(state).json()) as Github,
            dir,
        );
    });
}
