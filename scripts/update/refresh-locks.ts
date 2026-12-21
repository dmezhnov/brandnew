import { run } from '../common/run.ts';
import { getNewSums } from './get-new-sums.ts';
import { readText } from './read-text.ts';

/** Fits the lock files and the hashes in the directory to the changed files. */
export async function refreshLocks(
    dir: string,
    changed: string[],
): Promise<void> {
    if (changed.includes('Cargo.toml'))
        await run(
            Bun.$`cargo metadata --format-version 1`.cwd(dir),
            'cargo metadata',
        );

    if (changed.includes('package.json'))
        await run(Bun.$`bun install --lockfile-only`.cwd(dir), 'bun install');

    if (changed.includes('.github/release/targets.toml')) {
        const targets: Bun.BunFile = Bun.file(
            `${dir}/.github/release/targets.toml`,
        );

        await Bun.write(
            targets,
            await getNewSums(await targets.text(), readText),
        );
    }

    if (changed.includes('mise.toml'))
        await run(Bun.$`mise lock`.cwd(dir), 'mise lock');
}
