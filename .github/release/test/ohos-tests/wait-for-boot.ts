import { askBooted } from './ask-booted.ts';
import { BOOT_MINUTES } from './boot-minutes.ts';

/** Waits until the guest says it has booted; throws with the end of its console otherwise. */
export async function waitForBoot(
    qemu: Bun.Subprocess,
    log: string,
): Promise<void> {
    const deadline: number = Date.now() + BOOT_MINUTES * 60_000;
    let last: string = '';

    while (last !== 'true' && qemu.exitCode === null && Date.now() < deadline) {
        last = askBooted();
        if (last !== 'true') await Bun.sleep(2000);
    }

    if (last === 'true') return;
    if (qemu.exitCode !== null) last = `QEMU exited ${qemu.exitCode}`;

    const console: string[] = (await Bun.file(log).text())
        .split('\n')
        .slice(-40);

    throw new Error(
        `the emulator did not boot (last answer: ${last})\n${console.join('\n')}`,
    );
}
