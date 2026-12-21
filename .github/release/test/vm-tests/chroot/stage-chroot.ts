import { copy } from '../../../common/copy.ts';
import { fetchRoot } from './fetch-root.ts';
import { getChrootScript } from './get-chroot-script.ts';
import type { Vm } from '../vm.ts';

/**
 * Puts the OS files of a chroot and the script that enters it into share; returns
 * whether the tests need them.
 */
export async function stageChroot(vm: Vm, share: string): Promise<boolean> {
    const local: string | undefined = Bun.env.BRANDNEW_ROOT_TGZ;

    if (local) await copy(local, `${share}/root.tgz`);
    else if (vm.root) await fetchRoot(vm.root, `${share}/root.tgz`);
    else return false;

    await Bun.write(`${share}/chroot.sh`, getChrootScript(vm.os));
    return true;
}
