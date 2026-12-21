import { run } from '../../../../../scripts/common/run.ts';
import { fetchRoot } from '../chroot/fetch-root.ts';
import type { VmRoot } from '../vm-root.ts';
import { getTarShim } from './get-tar-shim.ts';
import { getUsedPath } from './get-used-path.ts';

/**
 * Downloads the archive with a QEMU of our own into dir and writes the script of getTarShim
 * there; AnyVM, which has no option for its QEMU, takes ours when dir is the first of PATH.
 */
export async function stageOwnQemu(
    qemu: VmRoot,
    arch: string,
    dir: string,
): Promise<void> {
    const tar: string | null = Bun.which('tar', { PATH: Bun.env.PATH ?? '' });

    if (!tar) throw new Error('tar is not installed');

    const archive: string = `${dir}/qemu.tar.zst`;

    await fetchRoot(qemu, archive);
    await Bun.write(
        `${dir}/tar`,
        getTarShim(tar, arch, archive, getUsedPath(dir)),
    );
    await run(Bun.$`chmod +x ${dir}/tar`, 'chmod');
}
