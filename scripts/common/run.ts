/**
 * Runs a shell command and returns its trimmed output; a failure is an error that names
 * what.
 */
export async function run(
    cmd: ReturnType<typeof Bun.$>,
    what: string,
): Promise<string> {
    const out: Bun.$.ShellOutput = await cmd.quiet().nothrow();

    if (out.exitCode !== 0)
        throw new Error(
            `${what} failed (exit ${out.exitCode}): ${out.stderr.toString().trim()}`,
        );

    return out.text().trim();
}
