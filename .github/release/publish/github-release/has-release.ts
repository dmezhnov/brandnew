/** Whether a release or a draft has the tag. When GitHub does not answer, it is an error. */
export function hasRelease(tag: string): boolean {
    const cmd: string[] = ['gh', 'release', 'view', tag, '--json', 'tagName'];
    const r: Bun.SyncSubprocess<'pipe', 'pipe'> = Bun.spawnSync(cmd, {
        stdout: 'pipe',
        stderr: 'pipe',
    });
    const error: string = r.stderr.toString().trim();

    if (r.exitCode === 0) return true;
    if (error === 'release not found') return false;
    throw new Error(`${cmd.join(' ')} failed (exit ${r.exitCode}): ${error}`);
}
