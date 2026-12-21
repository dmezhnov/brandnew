import { run } from '../../../../scripts/common/run.ts';
import { tee } from '../common/tee.ts';
import { getQemuArgs } from './get-qemu-args.ts';
import { GUEST_MINUTES } from './guest-minutes.ts';

/**
 * Installs Windows from the ISO on a disk in dir with the disk dir/cd beside it, whose
 * run.ps1 runs the tests and turns the guest off; returns what it wrote to the serial port.
 */
export async function runGuest(dir: string, iso: string): Promise<string> {
    await run(
        Bun.$`xorriso -as mkisofs -quiet -J -r -V TESTS -o ${dir}/tests.iso ${dir}/cd`,
        'xorriso',
    );
    await run(
        Bun.$`qemu-img create -q -f qcow2 ${dir}/disk.qcow2 20G`,
        'qemu-img',
    );

    const { code, out }: { code: number; out: string } = await tee([
        'timeout',
        `${GUEST_MINUTES}m`,
        'qemu-system-x86_64',
        ...getQemuArgs(`${dir}/disk.qcow2`, [iso, `${dir}/tests.iso`]),
    ]);

    // The results tell which targets had passed before.
    if (code !== 0) console.error(`::error::qemu exited ${code}`);
    return out;
}
