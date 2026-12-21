import { tee } from '../common/tee.ts';
import { BOOT_SECONDS } from './boot-seconds.ts';

/**
 * Starts the emulator with the product bundle; throws with the end of its serial log when
 * it does not start.
 */
export async function startEmulator(
    ffx: string[],
    bundle: string,
    log: string,
): Promise<void> {
    const { code }: { code: number; out: string } = await tee([
        ...ffx,
        'emu',
        'start',
        bundle,
        '--headless',
        '--engine',
        'qemu',
        '--net',
        'user',
        '--startup-timeout',
        String(BOOT_SECONDS),
        '--log',
        log,
    ]);

    if (code === 0) return;

    const serial: Bun.BunFile = Bun.file(`${log}.serial`);
    const text: string = (await serial.exists()) ? await serial.text() : '';

    throw new Error(
        `the emulator did not start (ffx exit ${code})\n${text.split('\n').slice(-40).join('\n')}`,
    );
}
