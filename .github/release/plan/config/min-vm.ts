import type { Downgrade } from '../../test/vm-tests/downgrade/downgrade.ts';
import type { VmRoot } from '../../test/vm-tests/vm-root.ts';

/** How the guest with the release min differs from the newest one. */
export type MinVm = {
    arch?: string; // absent = vm_arch
    root?: VmRoot; // base set of min; required with vm_root
    image?: VmRoot; // cloud image of min (.raw.zst), where AnyVM has no such guest
    downgrade?: Downgrade; // makes a newer guest of AnyVM one of min, where neither has it
    mmio?: boolean; // min has no driver for a disk and a network card on the PCI bus
};
