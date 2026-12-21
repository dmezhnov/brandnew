import type { VmRoot } from '../../test/vm-tests/vm-root.ts';

/** How the guest with the release min differs from the newest one. */
export type MinVm = {
    arch?: string; // absent = vm_arch
    root?: VmRoot; // base set of min; required with vm_root
    image?: VmRoot; // cloud image of min (.raw.zst), where AnyVM has no such guest
    missing?: boolean; // neither AnyVM nor an image: no test run on min yet
};
