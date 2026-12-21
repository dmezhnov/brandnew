import { MARK } from '../../common/mark.ts';
import type { Teed } from '../../common/teed.ts';
import { UNAME_MARK } from '../../common/uname-mark.ts';
import { readConsole } from './read-console.ts';

/**
 * Runs anyvm with a guest whose script writes to its console, and passes the console through. It
 * is stopped at the end of the tests (code 0, whatever their result), for it may never learn of
 * it. An end of anyvm before theirs is a failure; tests that have not begun after limitMs: stuck.
 */
export async function runOnConsole(
    cmd: string[],
    dataDir: string,
    limitMs: number,
): Promise<Teed> {
    const end: RegExp = new RegExp(`${MARK} \\d+\\s`);
    const started: number = Date.now();
    const p: Bun.Subprocess = Bun.spawn(cmd, {
        // By default the command gets the environment this program started with.
        env: { ...Bun.env },
        stdin: 'ignore',
        stdout: 'inherit',
        stderr: 'inherit',
    });
    let shown: number = 0;

    try {
        for (;;) {
            // Asked first: what the guest wrote before the end of anyvm is then read.
            const code: number | null = p.exitCode;
            const out: string = await readConsole(dataDir);

            await Bun.write(Bun.stdout, out.slice(shown));
            shown = out.length;

            if (end.test(out)) return { code: 0, out };
            else if (code !== null) return { code: code || 1, out };
            else if (
                !out.includes(UNAME_MARK) &&
                Date.now() - started > limitMs
            )
                return { code: 1, out, isStuck: true };
            else await Bun.sleep(500);
        }
    } finally {
        p.kill('SIGKILL');
        await p.exited;
    }
}
