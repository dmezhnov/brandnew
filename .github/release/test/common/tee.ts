/** Runs a command, passing its output through; returns it with the exit code. */
export async function tee(
    cmd: string[],
): Promise<{ code: number; out: string }> {
    const p: Bun.Subprocess<'ignore', 'pipe', 'inherit'> = Bun.spawn(cmd, {
        // By default the command gets the environment this program started with.
        env: { ...Bun.env },
        stdout: 'pipe',
        stderr: 'inherit',
    });
    const decoder: TextDecoder = new TextDecoder();
    let out: string = '';

    for await (const chunk of p.stdout) {
        await Bun.write(Bun.stdout, chunk);
        out += decoder.decode(chunk, { stream: true });
    }

    return { code: await p.exited, out };
}
