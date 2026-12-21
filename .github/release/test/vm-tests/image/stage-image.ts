import { run } from '../../../../../scripts/common/run.ts';
import { fetchRoot } from '../chroot/fetch-root.ts';
import type { VmRoot } from '../vm-root.ts';
import type { GuestImage } from './guest-image.ts';
import { getUserData } from './get-user-data.ts';

/** Downloads a cloud image into dir and makes the files that start a guest from it. */
export async function stageImage(
    image: VmRoot,
    dir: string,
): Promise<GuestImage> {
    const [raw, disk, seed, key]: [string, string, string, string] = [
        `${dir}/image.raw`,
        `${dir}/image.qcow2`,
        `${dir}/seed.iso`,
        `${dir}/key`,
    ];

    await fetchRoot(image, `${raw}.zst`);
    await run(Bun.$`zstd -q -d --rm ${raw}.zst -o ${raw}`, 'zstd');
    await run(
        Bun.$`qemu-img convert -f raw -O qcow2 ${raw} ${disk}`,
        'qemu-img',
    );
    await run(Bun.$`rm ${raw}`, 'rm');
    await run(Bun.$`ssh-keygen -q -t ed25519 -N ${''} -f ${key}`, 'ssh-keygen');

    const publicKey: string = (await Bun.file(`${key}.pub`).text()).trim();

    await Bun.write(`${dir}/seed/user-data`, getUserData(publicKey));
    await Bun.write(`${dir}/seed/meta-data`, 'instance-id: brandnew\n');
    await run(
        Bun.$`xorriso -as mkisofs -quiet -J -r -V cidata -o ${seed} ${dir}/seed`,
        'xorriso',
    );
    return { disk, seed, key };
}
