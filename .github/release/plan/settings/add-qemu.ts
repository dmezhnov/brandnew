import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Vm } from '../../test/vm-tests/vm.ts';
import { checkPinned } from './check-pinned.ts';

/** The guest with the QEMU of our own for its architecture, if there is one. */
export function addQemu(
    triple: string,
    vm: Vm | null,
    qemus: Record<string, VmRoot>,
): Vm | null {
    const qemu: VmRoot | undefined = vm ? qemus[vm.arch] : undefined;

    return vm && qemu
        ? { ...vm, qemu: checkPinned(triple, `qemu.${vm.arch}`, qemu) }
        : vm;
}
