import { run } from '../common/run.ts';

/**
 * Writes Cargo.lock and bun.lock of the directory anew, as lockFileMaintenance of Renovate
 * does: every package gets the newest version that the ones that need it allow.
 */
export async function renewLocks(dir: string): Promise<void> {
    await run(Bun.$`cargo update`.cwd(dir), 'cargo update');
    await run(Bun.$`rm -f bun.lock`.cwd(dir), 'rm bun.lock');
    await run(Bun.$`bun install --lockfile-only`.cwd(dir), 'bun install');
}
