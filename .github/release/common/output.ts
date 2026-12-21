/** Runs a command and returns its standard output; a failure is an error. */
export async function output(cmd: string[], cwd?: string): Promise<string> {
    const r: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync(cmd, {
        cwd,
        stdout: 'pipe',
        stderr: 'pipe',
    });

    if (r.exitCode !== 0)
        throw new Error(
            `${cmd.join(' ')} failed (exit ${r.exitCode}): ${r.stderr.toString().trim() || r.stdout.toString().trim()}`,
        );

    return r.stdout.toString();
}
