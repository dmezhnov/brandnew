/** Runs a command, passing its output through; returns it with the exit code. */
export async function tee(
    cmd: string[],
): Promise<{ code: number; out: string }> {
    const p = Bun.spawn(cmd, { stdout: 'pipe', stderr: 'inherit' });
    const decoder = new TextDecoder();
    let out = '';

    for await (const chunk of p.stdout) {
        await Bun.write(Bun.stdout, chunk);
        out += decoder.decode(chunk, { stream: true });
    }

    return { code: await p.exited, out };
}
