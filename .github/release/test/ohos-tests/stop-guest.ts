import { hdc } from './hdc.ts';

/** Stops QEMU and the hdc server. */
export async function stopGuest(qemu: Bun.Subprocess): Promise<void> {
    qemu.kill();
    await qemu.exited;
    hdc(['kill']);
}
