/** Runs a command with its output shown. */
export async function show(
    cmd: ReturnType<typeof Bun.$>,
    what: string,
): Promise<void> {
    const r: Bun.$.ShellOutput = await cmd.nothrow();

    if (r.exitCode !== 0)
        throw new Error(
            `${what} failed (exit ${r.exitCode}), see its output above`,
        );
}
