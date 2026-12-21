/** Byte range [start, end) of the GPT partition with this name. */
export function getPartition(
    disk: ArrayBuffer,
    name: string,
): [number, number] {
    const d: DataView<ArrayBuffer> = new DataView(disk);
    const SECTOR: number = 512;

    if (
        new TextDecoder().decode(new Uint8Array(disk, SECTOR, 8)) !== 'EFI PART'
    )
        throw new Error('the image has no GPT');

    const table: number = Number(d.getBigUint64(SECTOR + 72, true)) * SECTOR;
    const count: number = d.getUint32(SECTOR + 80, true);
    const size: number = d.getUint32(SECTOR + 84, true);

    for (let i: number = 0; i < count; i++) {
        const at: number = table + i * size;

        if (at + size > disk.byteLength) break;

        const label: string = new TextDecoder('utf-16le')
            .decode(new Uint8Array(disk, at + 56, 72))
            .replace(/\0.*$/, '');

        if (label === name)
            return [
                Number(d.getBigUint64(at + 32, true)) * SECTOR,
                (Number(d.getBigUint64(at + 40, true)) + 1) * SECTOR,
            ];
    }

    throw new Error(`the image has no partition ${name}`);
}
