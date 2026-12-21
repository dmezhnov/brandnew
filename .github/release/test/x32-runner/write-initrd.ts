import { copyBinaries } from '../../common/copy-binaries.ts';
import { copy } from '../../common/copy.ts';
import { isAsRoot } from '../../common/is-as-root.ts';
import { isOnMin } from '../../common/is-on-min.ts';
import { UIDS } from '../common/uids.ts';
import { getOldRoot } from '../old-glibc/get-old-root.ts';
import { appendedInitrd } from './appended-initrd.ts';
import { copyOldLibs } from './copy-old-libs.ts';
import { getArgsFile } from './get-args-file.ts';

/**
 * Writes the initramfs of the guest: the action's own with the test, its arguments, new
 * and brandnew added, and run_as, which starts the test as the user of the job;
 * for a run on the oldest glibc also that one, over the guest's own.
 */
export async function writeInitrd(
    dir: string,
    base: string,
    exe: string,
    args: string[],
    binDir: string,
): Promise<string> {
    await copy(exe, `${dir}/exe`);
    await copyBinaries(binDir, dir);
    await copy(`${dir}/run_as`, `${dir}/test`);
    await Bun.write(
        `${dir}/args`,
        getArgsFile([String(UIDS[isAsRoot() ? 0 : 1]), '/exe', ...args]),
    );

    const libs: string[] = isOnMin()
        ? await copyOldLibs(getOldRoot(), dir)
        : [];

    // Linux accepts concatenated initramfs archives; the later one adds files.
    await Bun.write(`${dir}/initrd.gz`, [
        await Bun.file(base).bytes(),
        await appendedInitrd(dir, libs),
    ]);
    return `${dir}/initrd.gz`;
}
