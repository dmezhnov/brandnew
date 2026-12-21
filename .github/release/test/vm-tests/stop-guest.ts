import { stopQemu } from './stop-qemu.ts';

/**
 * Stops the guest and deletes its images, so that the next one has the memory and the disk
 * for itself.
 */
export async function stopGuest(dataDir: string): Promise<void> {
    await stopQemu(dataDir);
    await Bun.$`rm -rf ${dataDir}`.quiet();
}
