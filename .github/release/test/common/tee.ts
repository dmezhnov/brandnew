import type { StartLimit } from './start-limit.ts';
import type { Teed } from './teed.ts';

/**
 * Runs a command, passing its output through; returns it with the exit code. A command that
 * exceeds the limit is killed, its children are not; a failure of hasBegun counts as no.
 */
export async function tee(cmd: string[], limit?: StartLimit): Promise<Teed> {
    const p: Bun.Subprocess<'ignore', 'pipe', 'inherit'> = Bun.spawn(cmd, {
        // By default the command gets the environment this program started with.
        env: { ...Bun.env },
        stdout: 'pipe',
        stderr: 'inherit',
    });
    const reader: ReadableStreamDefaultReader<Uint8Array<ArrayBuffer>> =
        p.stdout.getReader();
    const decoder: TextDecoder = new TextDecoder();
    let out: string = '';
    let isStuck: boolean = false;
    let isMarked: boolean = false;
    const stop: () => Promise<void> = async () => {
        const hasBegun: boolean | undefined = await limit
            ?.hasBegun?.()
            .catch((e: unknown) => {
                console.error(String(e));
                return false;
            });

        if (hasBegun || isMarked || p.exitCode !== null) return;

        isStuck = true;
        p.kill('SIGKILL');
        await reader.cancel();
    };
    const timer: Timer | undefined =
        limit && setTimeout(() => void stop(), limit.ms);

    try {
        for (;;) {
            const chunk: Bun.ReadableStreamDefaultReadResult<
                Uint8Array<ArrayBuffer>
            > = await reader.read();

            if (chunk.done) break;

            out += decoder.decode(chunk.value, { stream: true });

            if (limit && !isMarked && out.includes(limit.mark)) {
                isMarked = true;
                clearTimeout(timer);
            }

            await Bun.write(Bun.stdout, chunk.value);
        }

        const code: number = await p.exited;

        return isStuck ? { code, out, isStuck } : { code, out };
    } finally {
        clearTimeout(timer);
    }
}
