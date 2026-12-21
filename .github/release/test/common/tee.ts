import type { StartLimit } from './start-limit.ts';
import type { Teed } from './teed.ts';

/**
 * Runs a command, passing its output through; returns it with the exit code. A command that
 * exceeds the limit is killed, its children are not.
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
    const timer: Timer | undefined =
        limit &&
        setTimeout(() => {
            isStuck = true;
            p.kill('SIGKILL');
            void reader.cancel();
        }, limit.ms);

    try {
        for (;;) {
            const chunk: Bun.ReadableStreamDefaultReadResult<
                Uint8Array<ArrayBuffer>
            > = await reader.read();

            if (chunk.done) break;

            out += decoder.decode(chunk.value, { stream: true });

            if (limit && out.includes(limit.mark)) clearTimeout(timer);

            await Bun.write(Bun.stdout, chunk.value);
        }

        const code: number = await p.exited;

        return isStuck ? { code, out, isStuck } : { code, out };
    } finally {
        clearTimeout(timer);
    }
}
