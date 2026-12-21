import { sh } from './sh.ts';

/** Runs a command with its output shown; a failure is an error. */
export async function must(cmd: string[]): Promise<void> {
    const code: number = await sh(cmd);

    if (code !== 0) throw new Error(`${cmd.join(' ')} failed (exit ${code})`);
}
