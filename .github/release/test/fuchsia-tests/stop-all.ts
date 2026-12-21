import { tee } from '../common/tee.ts';

/** Stops the package server and the emulator; a failure is only reported. */
export async function stopAll(ffx: string[]): Promise<void> {
    for (const stop of [
        ['repository', 'server', 'stop', '--all'],
        ['emu', 'stop', '--all'],
    ]) {
        const { code }: { code: number; out: string } = await tee([
            ...ffx,
            ...stop,
        ]);

        if (code !== 0) console.error(`ffx ${stop.join(' ')} exited ${code}`);
    }
}
