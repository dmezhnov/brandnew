import { run } from '../../../../../scripts/common/run.ts';
import { getMmioQemu } from './get-mmio-qemu.ts';

/**
 * Writes the script of getMmioQemu into dir under the name of the QEMU of arch; AnyVM, which
 * has no option for such devices, takes it when dir is the first of PATH.
 */
export async function stageMmioQemu(arch: string, dir: string): Promise<void> {
    const name: string = `qemu-system-${arch}`;
    const qemu: string | null = Bun.which(name, { PATH: Bun.env.PATH ?? '' });

    if (!qemu) throw new Error(`${name} is not installed`);

    await Bun.write(`${dir}/${name}`, getMmioQemu(qemu));
    await run(Bun.$`chmod +x ${dir}/${name}`, 'chmod');
}
