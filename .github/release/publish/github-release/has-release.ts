/** Whether a release or a draft has the tag. When GitHub does not answer, it is an error. */
export function hasRelease(tag: string): boolean {
    const cmd = ['gh', 'release', 'view', tag, '--json', 'tagName'];
    const r = Bun.spawnSync(cmd, { stdout: 'pipe', stderr: 'pipe' });
    const error = r.stderr.toString().trim();

    if (r.exitCode === 0) return true;
    if (error === 'release not found') return false;
    throw new Error(`${cmd.join(' ')} failed (exit ${r.exitCode}): ${error}`);
}
