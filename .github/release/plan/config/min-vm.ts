import type { VmRoot } from '../../test/vm-tests/vm-root.ts';

/** How the guest with the release min differs from the newest one. */
export type MinVm = {
    arch?: string; // absent = vm_arch
    root?: VmRoot; // base set of min; required with vm_root
    missing?: boolean; // AnyVM has no such guest: no test run on min yet
};
