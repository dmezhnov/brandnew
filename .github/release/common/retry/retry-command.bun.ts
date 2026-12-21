// Runs a command that downloads something, again when it fails.
// Usage: bun .github/release/common/retry/retry-command.bun.ts <command> [arg]...
//   RETRY_PAUSE  milliseconds before the second attempt, or empty

import { retry } from './retry.ts';

/** Runs the command named on the command line. */
async function main(): Promise<void> {
    const cmd: string[] = Bun.argv.slice(2);

    if (!cmd[0])
        throw new Error('usage: retry-command.bun.ts <command> [arg]...');

    await retry(
        async () => {
            const code: number = await Bun.spawn(cmd, {
                stdio: ['inherit', 'inherit', 'inherit'],
            }).exited;

            if (code !== 0) throw new Error(`${cmd[0]} exited ${code}`);
        },
        undefined,
        Number(Bun.env.RETRY_PAUSE) || undefined,
    );
}

if (import.meta.main) await main();
