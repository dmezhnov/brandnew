/**
 * The command that runs another one as root. sudo clears the environment and the one of
 * Ubuntu cannot keep it, so what the tests need is named again.
 */
export function getRootCommand(
    cmd: string[],
    env: Record<string, string | undefined> = Bun.env,
): string[] {
    const kept: [string, string | undefined][] = Object.entries(env).filter(
        ([name]) =>
            /^(PATH|TMPDIR|LD_LIBRARY_PATH|(QEMU|RUST|BRANDNEW)_.*)$/.test(
                name,
            ),
    );

    return ['sudo', '-n', 'env', ...kept.map(([k, v]) => `${k}=${v}`), ...cmd];
}
