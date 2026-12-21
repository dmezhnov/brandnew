/** Runs a command with the terminal attached; returns its exit code. */
export function inheritRun(
    cmd: string[],
    env?: Record<string, string>,
): number {
    const r: Bun.SyncSubprocess<'inherit', 'inherit'> = Bun.spawnSync(cmd, {
        stdio: ['inherit', 'inherit', 'inherit'],
        env: env ?? Bun.env,
    });

    if (r.exitCode === null)
        throw new Error(`${cmd[0]} killed by ${r.signalCode ?? 'a signal'}`);

    return r.exitCode;
}
