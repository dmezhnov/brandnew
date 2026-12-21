import { copy } from '../../../common/copy.ts';
import { fetchRoot } from './fetch-root.ts';
import { getChrootScript } from './get-chroot-script.ts';
import type { Vm } from '../vm.ts';

/**
 * Puts the OS files of a chroot and the script that enters it into share; returns
 * whether the tests need them. Packed tests may have brought root.tgz.
 */
export async function stageChroot(vm: Vm, share: string): Promise<boolean> {
    const local: string | undefined = Bun.env.BRANDNEW_ROOT_TGZ;

    const root: string = `${share}/root.tgz`;

    if (local) await copy(local, root);
    else if (vm.root) await fetchRoot(vm.root, root);
    else if (!(await Bun.file(root).exists())) return false;

    await Bun.write(`${share}/chroot.sh`, getChrootScript(vm.os));
    return true;
}
