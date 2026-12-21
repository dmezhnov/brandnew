import { ATTEMPTS } from './attempts.ts';
import { retry } from './retry.ts';
import { sh } from './sh.ts';
import { sudo } from './sudo.ts';

/**
 * Runs an apt-get command under a time limit, again when it fails: a new attempt opens
 * new connections and continues the files already begun.
 */
export async function persist(seconds: number, cmd: string[]): Promise<void> {
    const limited: string[] = [
        ...sudo,
        'timeout',
        '-k',
        '10',
        `${seconds}`,
        ...cmd,
    ];
    const code: number = await retry(ATTEMPTS, async (i) => {
        const c: number = await sh(limited);

        if (c !== 0)
            console.error(`attempt ${i} of ${ATTEMPTS}: ${cmd[1]} exited ${c}`);

        return c;
    });

    if (code !== 0) throw new Error(`apt-get ${cmd[1]} failed (exit ${code})`);
}
