/** Runs a command with its output shown; returns its exit code. */
export async function sh(cmd: string[]): Promise<number> {
    return await Bun.spawn(cmd, { stdout: 'inherit', stderr: 'inherit' })
        .exited;
}
