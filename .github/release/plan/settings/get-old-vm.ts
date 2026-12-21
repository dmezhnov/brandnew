import type { Vm } from '../../test/vm-tests/vm.ts';
import type { Family } from '../config/family.ts';
import type { MinVm } from '../config/min-vm.ts';
import type { Target } from '../config/target.ts';
import { checkPinned } from './check-pinned.ts';
import { getDowngrade } from './get-downgrade.ts';
import { getTestThreads } from './get-test-threads.ts';

/**
 * The guest with the oldest supported release, on which the tests run a second time; null =
 * no such run: the newest release is the only one.
 */
export function getOldVm(
    t: Target,
    family: Family,
    min: string,
    vm: Vm | null,
): Vm | null {
    const own: MinVm = t.min_vm ?? {};

    if (!vm || min === 'max' || min === vm.release) {
        if (t.min_vm)
            throw new Error(`${t.triple}: min_vm set, but its tests run once`);

        return null;
    }

    if (own.image && own.downgrade)
        throw new Error(`${t.triple}: min_vm has both image and downgrade`);

    // The libraries of the newest release would hide what the oldest one lacks.
    if (vm.root && !own.root)
        throw new Error(`${t.triple}: vm_root requires a min_vm.root`);

    return {
        ...vm,
        release: min,
        arch: own.arch ?? vm.arch,
        root: own.root ? checkPinned(t.triple, 'min_vm.root', own.root) : null,
        ...(own.image && {
            image: checkPinned(t.triple, 'min_vm.image', own.image),
        }),
        ...(own.downgrade && {
            downgrade: getDowngrade(t.triple, min, own.downgrade),
            // The sets bring the libraries of min.
            libs: [],
        }),
        ...(own.mmio && { mmio: true }),
        uname: min,
        threads: getTestThreads(t, family.min_test_threads ?? vm.threads),
    };
}
