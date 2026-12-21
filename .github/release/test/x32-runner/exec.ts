import { execEnv } from '../../common/exec-env.ts';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { inheritRun } from '../../common/inherit-run.ts';
import { getImageDir } from './get-image-dir.ts';
import { getQemuCommand } from './get-qemu-command.ts';
import { getStatus } from './get-status.ts';
import { writeInitrd } from './write-initrd.ts';

/**
 * Boots the x32 guest with a test binary, new and brandnew; returns the test's exit
 * status.
 */
export async function exec(exe: string, args: string[]): Promise<number> {
    const { inner, binDir }: { inner: string[]; binDir: string } = execEnv();
    const image: string = getImageDir(inner);

    return await inTempDir(async (dir) => {
        const base: string = `${image}/initrd.gz`;
        const initrd: string = await writeInitrd(dir, base, exe, args, binDir);
        const status: string = `${dir}/status`;
        const qemu: number = inheritRun(getQemuCommand(image, initrd, status));

        if (qemu !== 0) throw new Error(`qemu exited ${qemu}`);
        return getStatus(await Bun.file(status).text());
    });
}
