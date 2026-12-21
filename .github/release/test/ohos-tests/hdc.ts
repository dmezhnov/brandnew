/** One hdc command; a call to a guest that still boots can block, hence the limit. */
export function hdc(
    args: string[],
    seconds = 15,
): { code: number; out: string } {
    const r: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync(
        ['hdc', ...args],
        {
            stdout: 'pipe',
            stderr: 'pipe',
            timeout: seconds * 1000,
        },
    );

    return {
        code: r.exitCode ?? -1,
        out: `${r.stdout.toString()}${r.stderr.toString()}`.trim(),
    };
}
