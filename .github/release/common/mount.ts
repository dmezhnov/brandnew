/**
 * Runs a FUSE driver that mounts and stays in the background; its output goes to the file
 * log.
 */
export async function mount(cmd: string[], log: string): Promise<void> {
    // The driver stays in the background with the output open: a pipe would never end.
    const p: Bun.SyncSubprocess<Bun.BunFile, Bun.BunFile> = Bun.spawnSync(cmd, {
        stdout: Bun.file(log),
        stderr: Bun.file(log),
    });

    if (p.exitCode !== 0)
        throw new Error(
            `${cmd[0]} failed (exit ${p.exitCode}): ${await Bun.file(log).text()}`,
        );
}
