import { getPartition } from './get-partition.ts';

/** Copies the REDOX partition of the disk image into a file of its own. */
export async function extractRedox(disk: string, to: string): Promise<void> {
    const file: Bun.BunFile = Bun.file(disk);
    const head: ArrayBuffer = await file.slice(0, 64 * 1024).arrayBuffer();
    const [start, end]: [number, number] = getPartition(head, 'REDOX');

    await Bun.write(to, file.slice(start, end));
}
