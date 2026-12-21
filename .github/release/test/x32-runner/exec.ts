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
    const { inner, binDir } = execEnv();
    const image = getImageDir(inner);

    return await inTempDir(async (dir) => {
        const base = `${image}/initrd.gz`;
        const initrd = await writeInitrd(dir, base, exe, args, binDir);
        const status = `${dir}/status`;
        const qemu = inheritRun(getQemuCommand(image, initrd, status));

        if (qemu !== 0) throw new Error(`qemu exited ${qemu}`);
        return getStatus(await Bun.file(status).text());
    });
}
