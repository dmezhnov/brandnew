import { output } from '../../common/output.ts';
import { ufsPartition } from './ufs-partition.ts';

/** Moves the UFS partition of the disk image into a file of its own. */
export async function extractUfs(disk: string, to: string): Promise<void> {
    const file: Bun.BunFile = Bun.file(disk);
    const [start, length]: [number, number] = await ufsPartition(
        async (o, n) => new DataView(await file.slice(o, o + n).arrayBuffer()),
    );

    // dd keeps the free space of the 5 GB file system as holes.
    await output([
        'dd',
        `if=${disk}`,
        `of=${to}`,
        'bs=1M',
        'iflag=skip_bytes,count_bytes',
        `skip=${start}`,
        `count=${length}`,
        'conv=sparse',
        'status=none',
    ]);
    await output(['rm', disk]);
}
