import { getQemuArgs } from './get-qemu-args.ts';

/** Starts QEMU with the images in the background; the guest's console goes to the file log. */
export function startGuest(images: string, log: string): Bun.Subprocess {
    return Bun.spawn(['qemu-system-x86_64', ...getQemuArgs(images)], {
        stdin: 'ignore',
        stdout: Bun.file(log),
        stderr: 'inherit',
    });
}
