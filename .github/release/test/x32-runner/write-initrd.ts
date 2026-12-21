import { copyBinaries } from '../../common/copy-binaries.ts';
import { copy } from '../../common/copy.ts';
import { appendedInitrd } from './appended-initrd.ts';
import { getArgsFile } from './get-args-file.ts';

/**
 * Writes the initramfs of the guest: the action's own with the test, its arguments, new
 * and brandnew added.
 */
export async function writeInitrd(
    dir: string,
    base: string,
    exe: string,
    args: string[],
    binDir: string,
): Promise<string> {
    await copy(exe, `${dir}/test`);
    await copyBinaries(binDir, dir);
    await Bun.write(`${dir}/args`, getArgsFile(args));
    // Linux accepts concatenated initramfs archives; the later one adds files.
    await Bun.write(`${dir}/initrd.gz`, [
        await Bun.file(base).bytes(),
        await appendedInitrd(dir),
    ]);
    return `${dir}/initrd.gz`;
}
