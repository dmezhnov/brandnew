/**
 * The prefix of commands that change root: sudo when it is not writable, otherwise
 * nothing.
 */
export async function getSudo(root: string): Promise<string[]> {
    const { exitCode }: Bun.$.ShellOutput = await Bun.$`test -w ${root}`
        .quiet()
        .nothrow();

    return exitCode === 0 ? [] : ['sudo'];
}
